/* Suivi : état versionné, révision espacée, bilan parent, export/import. Logique pure, sans DOM. */
(function (G) {
  const P = (G.PPC = G.PPC || {});
  const SCHEMA = 2;
  const CLE = 'ppc.progression';
  const REVISIONS = [1, 3, 7];
  const MARQUE = '---DONNEES---';
  const LIMITE_EXPORT = 5000;
  const MAX_COMP = 15;
  const DIVISIONS = [[0, 'Division 6'], [100, 'Division 5'], [250, 'Division 4'], [500, 'Division 3'], [900, 'Division 2'], [1400, 'Division 1'], [2000, 'Élite']];
  const TROPHEES = [
    { id: 'premier_diagnostic', nom: 'Détecté par le recruteur', cond: (e) => Object.keys(e.diag).length >= 1 },
    { id: 'diagnostic_complet', nom: 'Bilan de santé complet', cond: (e) => Object.keys(e.diag).length >= 3 },
    { id: 'trois_jours', nom: 'Trois jours de suite', cond: (e, d) => serieJours(e, d) >= 3 },
    { id: 'tirs_parfaits', nom: 'Cinq tirs, cinq buts', cond: (e) => e.seances.some((s) => s.f === 'tirs' && s.q === 5 && s.ok === 5) },
    { id: 'revision_j7', nom: 'Mémoire de fer', cond: (e) => !!e.flags.revision_j7 },
    { id: 'serie_10', nom: 'Série de dix', cond: (e) => e.serieMax >= 10 },
  ];

  const copie = (x) => JSON.parse(JSON.stringify(x));
  const z = (n) => String(n).padStart(2, '0');
  const aujourdhui = (d = new Date()) => `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`;
  function ajouterJours(date, n) {
    const [y, m, j] = date.split('-').map(Number);
    const d = new Date(Date.UTC(y, m - 1, j + n));
    return `${d.getUTCFullYear()}-${z(d.getUTCMonth() + 1)}-${z(d.getUTCDate())}`;
  }
  const ecartJours = (a, b) => Math.round((Date.UTC(...b.split('-').map((v, i) => (i === 1 ? v - 1 : +v))) - Date.UTC(...a.split('-').map((v, i) => (i === 1 ? v - 1 : +v)))) / 86400000);

  function etatVide(date) {
    return { schema: SCHEMA, cree: date, xp: 0, serieMax: 0, comp: {}, codes: {}, diag: {}, revision: [], seances: [], modules: {}, trophees: {}, flags: {}, guide: [] };
  }
  /* Migrations : une fonction par version quittée. 1 vers 2 : ajout du journal du guide d'équations. */
  const MIGRATIONS = { 1: (e) => ({ ...e, schema: 2, guide: [] }) };
  function migrer(data, date) {
    if (!data || typeof data !== 'object') return etatVide(date);
    if (typeof data.schema !== 'number') throw new Error('Données sans numéro de version.');
    if (data.schema > SCHEMA) throw new Error('Ces données viennent d\'une version plus récente de l\'application.');
    let e = copie(data);
    while (e.schema < SCHEMA) { e = MIGRATIONS[e.schema](e); }
    const v = etatVide(date);
    for (const k of Object.keys(v)) if (e[k] === undefined) e[k] = v[k];
    return e;
  }

  const division = (xp) => DIVISIONS.filter(([s]) => xp >= s).pop()[1];
  const prochainSeuil = (xp) => { const s = DIVISIONS.find(([x]) => x > xp); return s ? s[0] : null; };

  /* Enregistre un résultat d'exercice (premier essai) : compétence, erreurs, file de révision. */
  function enregistrerReponse(etat, r) {
    const e = copie(etat);
    const c = (e.comp[r.comp] = e.comp[r.comp] || { t: 0, ok: 0, codes: {} });
    c.t += 1;
    if (r.ok) c.ok += 1;
    else if (r.code) { c.codes[r.code] = (c.codes[r.code] || 0) + 1; e.codes[r.code] = (e.codes[r.code] || 0) + 1; }
    if (!r.ok && r.code && !e.revision.some((x) => x.m === r.mod && x.g === r.gen && x.c === r.code)) e.revision.push({ m: r.mod, g: r.gen, c: r.code, d: r.date, s: 0 });
    return e;
  }
  const echeance = (x) => ajouterJours(x.d, REVISIONS[x.s]);
  const revisionsDues = (etat, date, max = 5) => etat.revision.filter((x) => echeance(x) <= date && (!x.p || x.p <= date)).sort((a, b) => (echeance(a) < echeance(b) ? -1 : 1)).slice(0, max);
  function resultatRevision(etat, r) {
    const e = copie(etat);
    const i = e.revision.findIndex((x) => x.m === r.m && x.g === r.g && x.c === r.c);
    if (i < 0) return e;
    if (r.ok) {
      e.revision[i].s += 1;
      e.revision[i].p = ajouterJours(r.date, 1); /* jamais deux fois le même jour */
      if (e.revision[i].s >= REVISIONS.length) { e.revision.splice(i, 1); e.flags.revision_j7 = true; }
    } else { e.revision[i].d = r.date; e.revision[i].s = 0; delete e.revision[i].p; }
    return e;
  }

  const ordreStatut = { casse: 0, fragile: 1, solide: 2 };
  /* resultats : { maillonId: {ok, t, codes:[]} } dans l'ordre de la chaîne ; arrêt possible au premier maillon cassé. */
  function enregistrerDiagnostic(etat, parcours, ordre, resultats, date) {
    const e = copie(etat);
    const maillons = {}; let premier = null;
    for (const id of ordre) {
      const r = resultats[id];
      if (!r) { maillons[id] = { statut: 'non_teste' }; continue; }
      const statut = r.ok === r.t ? 'solide' : r.ok === 0 ? 'casse' : 'fragile';
      maillons[id] = { ok: r.ok, t: r.t, statut, codes: r.codes };
      if (!premier && statut === 'casse') premier = id;
    }
    if (!premier) premier = ordre.find((id) => maillons[id].statut === 'fragile') || null;
    e.diag[parcours] = { date, maillons, premier, ordre };
    return e;
  }

  /* Guide d'équations : une entrée par équation travaillée, et les résultats de chaque étape (premier essai). */
  function enregistrerGuide(etat, r) {
    const e = copie(etat);
    e.guide = [...(e.guide || []), { d: r.d, t: r.t, eq: String(r.eq).slice(0, 60), n: r.n, ok: r.ok, mt: r.mt, ps: r.ps, fin: !!r.fin }].slice(-30);
    for (const s of r.steps) {
      const c = (e.comp[`guide:${s.id}`] = e.comp[`guide:${s.id}`] || { t: 0, ok: 0, codes: {} });
      c.t += 1;
      if (s.statut === 'ok' && s.essais === 1) c.ok += 1;
      s.codes.forEach((code) => { c.codes[code] = (c.codes[code] || 0) + 1; e.codes[code] = (e.codes[code] || 0) + 1; });
    }
    return e;
  }

  /* Vidéos ouvertes : un compteur par sujet, pour savoir ce qui a demandé un coup de pouce. */
  function enregistrerVideo(etat, sujet, date) {
    const e = copie(etat);
    const videos = { ...((e.flags && e.flags.videos) || {}) };
    videos[sujet] = (videos[sujet] || 0) + 1;
    e.flags = { ...e.flags, videos, derniereVideo: date };
    return e;
  }

  function enregistrerSeance(etat, s) {
    const e = copie(etat);
    e.seances.push(s);
    if (e.seances.length > 120) e.seances = e.seances.slice(-120);
    e.serieMax = Math.max(e.serieMax, s.serie || 0);
    return e;
  }
  const ajouterXP = (etat, n) => ({ ...copie(etat), xp: etat.xp + n });
  function serieJours(etat, date) {
    const jours = new Set(etat.seances.map((s) => s.d));
    let d = jours.has(date) ? date : ajouterJours(date, -1); let n = 0;
    while (jours.has(d)) { n++; d = ajouterJours(d, -1); }
    return n;
  }
  function evaluerTrophees(etat, date) {
    const e = copie(etat); const nouveaux = [];
    for (const t of TROPHEES) if (!e.trophees[t.id] && t.cond(e, date)) { e.trophees[t.id] = date; nouveaux.push(t.nom); }
    return { etat: e, nouveaux };
  }

  /* ---------- bilan parent ---------- */
  function bilan(etat, date) {
    const depuis = ajouterJours(date, -6);
    const sem = etat.seances.filter((s) => s.d >= depuis && s.d <= date);
    const formats = {};
    for (const s of etat.seances) { const f = (formats[s.f] = formats[s.f] || { dem: 0, fin: 0 }); f.dem += 1; if (s.fin) f.fin += 1; }
    const competences = Object.entries(etat.comp).map(([id, c]) => ({ id, ok: c.ok, t: c.t, taux: c.t ? c.ok / c.t : 0, codes: c.codes })).sort((a, b) => a.taux - b.taux);
    const erreurs = Object.entries(etat.codes).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([code, n]) => ({ code, n, libelle: P.libelle ? P.libelle(code) : code }));
    return {
      date, xp: etat.xp, division: division(etat.xp), serie: serieJours(etat, date), joursActifs: new Set(sem.map((s) => s.d)).size,
      seances7: sem.length, terminees7: sem.filter((s) => s.fin).length, formats, competences, erreurs,
      diagnostics: etat.diag, revisionsEnAttente: etat.revision.length, trophees: Object.keys(etat.trophees).length,
      videos: (etat.flags && etat.flags.videos) || {},
      guide: { equations: (etat.guide || []).length, ok: (etat.guide || []).reduce((a, g) => a + g.ok, 0), montre: (etat.guide || []).reduce((a, g) => a + g.mt, 0), passe: (etat.guide || []).reduce((a, g) => a + g.ps, 0), dernieres: (etat.guide || []).slice(-5) },
    };
  }
  const pct = (a, b) => (b ? `${Math.round((100 * a) / b)} %` : 'Je ne sais pas');

  function texteLisible(etat, date) {
    const b = bilan(etat, date);
    const L = [`PPC-BILAN v${SCHEMA} | ${date} | XP ${b.xp} | ${b.division}`];
    L.push(`7 derniers jours : ${b.joursActifs} jours actifs, ${b.seances7} séances, ${b.terminees7} terminées (${pct(b.terminees7, b.seances7)}). Série en cours : ${b.serie} j.`);
    L.push(`Formats (démarrées/terminées) : ${Object.entries(b.formats).map(([f, v]) => `${f} ${v.dem}/${v.fin}`).join(' ; ') || 'aucune séance'}`);
    for (const [p, d] of Object.entries(b.diagnostics)) {
      const det = d.ordre.map((id) => { const m = d.maillons[id]; return m.statut === 'non_teste' ? `${id} non testé` : `${id} ${m.ok}/${m.t}`; }).join(' ; ');
      L.push(`Diagnostic ${p} (${d.date}) : premier maillon ${d.premier ? `à travailler = ${d.premier}` : 'à travailler = aucun détecté'}. ${det}`);
    }
    const plus = b.competences.length > MAX_COMP ? ` ; (+${b.competences.length - MAX_COMP} autres)` : '';
    L.push(`Compétences, les plus faibles d'abord (réussies/essais, premier essai) : ${b.competences.slice(0, MAX_COMP).map((c) => `${c.id} ${c.ok}/${c.t}`).join(' ; ') || 'aucune donnée'}${plus}`);
    L.push(`Erreurs fréquentes : ${b.erreurs.map((x) => `${x.code} x${x.n}`).join(' ; ') || 'aucune donnée'}`);
    L.push(`Révisions en attente : ${b.revisionsEnAttente}`);
    const vid = Object.entries(b.videos).sort((x, y) => y[1] - x[1]);
    if (vid.length) L.push(`Vidéos ouvertes (coups de pouce) : ${vid.map(([s, n]) => `${s} ${n}`).join(' ; ')}`);
    if (b.guide.equations) L.push(`Guide d'équations : ${b.guide.equations} équations. Étapes réussies seul ${b.guide.ok}, montrées ${b.guide.montre}, passées ${b.guide.passe}. Dernières : ${b.guide.dernieres.map((g) => `${g.eq} [${g.ok}/${g.mt}/${g.ps}]`).join(' ; ')}`);
    return L.join('\n');
  }
  /* Niveaux de réduction successifs : on sacrifie d'abord l'historique, jamais la validité des données. */
  function reduire(etat, niveau) {
    const e = copie(etat);
    const tronque = (n) => { e.seances = n ? e.seances.slice(-n) : []; };
    tronque([60, 30, 12, 0, 0, 0, 0][niveau]);
    if (niveau >= 1) e.revision = e.revision.slice(0, [99, 20, 15, 8, 5, 3, 0][niveau]);
    if (niveau >= 2) Object.values(e.diag).forEach((d) => Object.values(d.maillons).forEach((m) => { if (m.codes) m.codes = m.codes.slice(0, niveau >= 5 ? 0 : 2); }));
    if (niveau >= 3) Object.values(e.comp).forEach((c) => { c.codes = {}; });
    const gardeGuide = [30, 10, 5, 0, 0, 0, 0][niveau];
    e.guide = gardeGuide ? (e.guide || []).slice(-gardeGuide) : [];
    if (niveau >= 4) e.codes = {};
    if (niveau >= 5) {
      e.comp = Object.fromEntries(Object.entries(e.comp).sort((a, b) => a[1].ok / (a[1].t || 1) - b[1].ok / (b[1].t || 1)).slice(0, 25));
      e.trophees = {};
    }
    if (niveau >= 6) return { schema: e.schema, cree: e.cree, xp: e.xp, serieMax: e.serieMax, comp: {}, codes: {}, diag: {}, revision: [], seances: [], modules: {}, trophees: {}, flags: {}, guide: [] };
    return e;
  }
  /* Export : partie lisible pour Gérald, puis données compactes pour restaurer ; 5 000 caractères maximum. */
  function exporter(etat, date) {
    const lisible = texteLisible(etat, date);
    let dernier = '';
    for (let niveau = 0; niveau <= 6; niveau++) {
      dernier = `${lisible}\n${MARQUE}\n${JSON.stringify(reduire(etat, niveau))}`;
      if (dernier.length <= LIMITE_EXPORT) return dernier;
    }
    return dernier;
  }
  function importer(texte, date) {
    const i = String(texte || '').indexOf(MARQUE);
    if (i < 0) throw new Error('Texte non reconnu : il manque la partie données.');
    let data;
    try { data = JSON.parse(texte.slice(i + MARQUE.length).trim()); } catch (err) { throw new Error('Données abîmées : copie le texte en entier.'); }
    return migrer(data, date);
  }

  Object.assign(P, { SCHEMA, CLE, REVISIONS, TROPHEES, DIVISIONS, MARQUE, LIMITE_EXPORT, aujourdhui, ajouterJours, ecartJours, etatVide, migrer, division, prochainSeuil,
    enregistrerReponse, revisionsDues, resultatRevision, echeance, enregistrerDiagnostic, enregistrerGuide, enregistrerVideo, enregistrerSeance, ajouterXP, serieJours, evaluerTrophees, bilan, texteLisible, exporter, importer });
})(globalThis);
