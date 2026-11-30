/* Moteur de l'application : écrans, séance du jour, formats de jeu, bilan parent. */
(function () {
  'use strict';
  const P = globalThis.PPC;
  const registre = {};
  const ABANDON = { abandon: true };
  const erreursChargement = [];
  globalThis.registerModule = (m) => {
    const e = P.validerModule(m);
    if (e.length) erreursChargement.push(`Module ${m.id || '?'} : ${e.join(', ')}`); else registre[m.id] = m;
  };

  /* ---------- petits outils DOM (aucun innerHTML avec du texte variable) ---------- */
  function h(tag, props, ...enfants) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(props || {})) {
      if (k === 'class') el.className = v;
      else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else if (v === true) el.setAttribute(k, '');
      else if (v !== false && v != null) el.setAttribute(k, v);
    }
    for (const e of enfants.flat()) if (e != null && e !== false) el.append(e.nodeType ? e : document.createTextNode(String(e)));
    return el;
  }
  const ICONES = {
    balle: '<circle cx="12" cy="12" r="9"/><path d="M12 7l4 3-1.5 5h-5L8 10z"/>', ok: '<path d="M5 13l4 4 10-10"/>', ko: '<path d="M6 6l12 12M18 6L6 18"/>',
    coupe: '<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M9 20h6"/>', bilan: '<path d="M5 20V10M12 20V4M19 20v-7"/>',
    lecture: '<path d="M8 5v14l11-7z"/>', equation: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 12h2M12 12h2M8 16h2M12 16h2"/>', appareil: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>', cloche: '<path d="M6 17v-6a6 6 0 0 1 12 0v6l2 2H4zM10 21h4"/>',
  };
  function icone(nom) { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', 'ico'); s.setAttribute('aria-hidden', 'true'); s.innerHTML = ICONES[nom]; return s; }
  const bouton = (texte, onclick, cls = '', ico) => h('button', { type: 'button', class: `btn ${cls}`, onclick }, ico ? icone(ico) : null, texte);
  const racine = document.getElementById('app');
  let minuteurs = [];
  const arreter = () => { minuteurs.forEach(clearInterval); minuteurs = []; };
  let surAccueil = false;
  function montrer(...noeuds) { arreter(); surAccueil = false; racine.replaceChildren(...noeuds.filter(Boolean)); window.scrollTo(0, 0); }
  const graine = () => Math.floor(Math.random() * 2147483647);

  /* ---------- sauvegarde locale ---------- */
  let etat; let stockageOk = true; let memoire = null; let avertissement = null;
  function lireStockage() { try { const t = localStorage.getItem(P.CLE); return t ? JSON.parse(t) : null; } catch (e) { return memoire; } }
  function sauver(e) { memoire = e; try { localStorage.setItem(P.CLE, JSON.stringify(e)); return true; } catch (err) { return false; } }
  function maj(f) { etat = f(etat); if (!sauver(etat)) stockageOk = false; }

  /* ---------- saisie ---------- */
  const AIDES = { nombre: ['·10^', '/', '-'], fraction: ['/', '-', ','], ensemble: ['{', '}', ';', '∅', '-', '/', '≠'], entiers: [',', '-'], formule: ['(', ')'], expression: ['·', '/', '(', ')', '=', '+', '-'], texte: [] };
  function apercu(type, t) {
    if (!t.trim()) return '';
    if (type === 'nombre') { const r = P.lireNombre(t); return r ? `Je lis : ${r.sci ? `${P.fmtSig(r.mant, 6)} · 10${P.exposant(r.exp)}` : P.fmtSig(r.valeur, 6)}` : 'Je ne comprends pas cette écriture.'; }
    if (type === 'formule') return P.compterAtomes(t) ? `Je lis : ${P.lire(P.nettoyerFormule(t))}` : 'Vérifie les majuscules et les parenthèses.';
    if (type === 'ensemble') { const r = P.lireEnsemble(t); return r ? `Je lis : ${r.vide ? 'S = ∅' : P.ecrireEnsemble(r.vals)}` : 'Je ne comprends pas cette écriture.'; }
    if (type === 'entiers') {
      const jetons = t.split(/[;,\s]+/).filter(Boolean); const vals = jetons.map((j) => P.Frac.lire(j));
      return vals.length && vals.every((v) => v && v.frac.estEntier()) ? `Je lis : ${vals.map((v) => v.frac.affiche()).join(' ; ')}` : 'Écris des nombres entiers séparés par des virgules.';
    }
    if (type === 'fraction') { const r = P.Frac.lire(String(t).replace(/^\s*x\s*=\s*/i, '')); return r ? `Je lis : ${r.frac.affiche()}` : 'Écris un nombre ou une fraction, comme 3/4.'; }
    return '';
  }
  function zoneTexte(exo, valider) {
    const type = exo.saisie.type;
    const champ = h('input', { type: 'text', autocapitalize: 'off', autocomplete: 'off', autocorrect: 'off', spellcheck: 'false', inputmode: type === 'nombre' ? 'decimal' : 'text', enterkeyhint: 'done', 'aria-label': 'Ta réponse' });
    const vue = h('div', { class: 'apercu', 'aria-live': 'polite' });
    champ.addEventListener('input', () => { vue.textContent = apercu(type, champ.value); });
    champ.addEventListener('keydown', (e) => { if (e.key === 'Enter' && champ.value.trim()) valider(champ.value); });
    const symboles = [...(exo.saisie.variables || []), ...(AIDES[type] || [])];
    const aide = h('div', { class: 'aide' }, symboles.map((v) => h('button', { type: 'button', class: 'btn', 'aria-label': `Insérer ${v}`, onpointerdown: (e) => e.preventDefault(),
      onclick: () => { champ.setRangeText(v === '-' ? '-' : v, champ.selectionStart, champ.selectionEnd, 'end'); champ.dispatchEvent(new Event('input')); champ.focus(); } }, v === '-' ? '−' : v)));
    const ok = bouton('Valider', () => { if (champ.value.trim()) valider(champ.value); }, 'primaire');
    const noeud = h('div', {}, exo.saisie.unite ? h('div', { class: 'unite' }, `Réponse en ${exo.saisie.unite}`) : null, champ, vue, symboles.length ? aide : null, ok);
    return { noeud, focus: () => champ.focus() };
  }
  function zoneChoix(exo, valider) {
    return { noeud: h('div', { class: 'choix' }, exo.saisie.options.map((o) => bouton(o.texte, () => valider(o.id)))), focus: () => {} };
  }
  function zoneCoefficients(exo, valider) {
    const champs = []; const ligne = h('div', { class: 'equation' });
    const poser = (liste, debut) => liste.forEach((f, i) => {
      const c = h('input', { type: 'text', inputmode: 'numeric', placeholder: '1', 'aria-label': `Coefficient devant ${f}` }); champs.push(c);
      ligne.append(c, h('span', {}, f)); if (i < liste.length - 1) ligne.append(h('span', {}, '+'));
    });
    poser(exo.saisie.reactifs); ligne.append(h('span', {}, '→')); poser(exo.saisie.produits);
    const ok = bouton('Valider', () => valider(champs.map((c) => (c.value.trim() === '' ? '1' : c.value.trim()))), 'primaire');
    return { noeud: h('div', {}, h('div', { class: 'unite' }, 'Écris les coefficients. Vide veut dire 1.'), ligne, ok), focus: () => champs[0].focus() };
  }

  /* ---------- un exercice ---------- */
  function resoudre(exo, opts) {
    return new Promise((resolve, reject) => {
      let essais = 0; let premier = null; let fini = false;
      const retour = h('div', { class: 'retour', 'aria-live': 'polite', hidden: true });
      const zone = h('div', {});
      const voir = (cls, ...c) => { retour.hidden = false; retour.className = `retour ${cls}`; retour.replaceChildren(...c.filter(Boolean)); };
      const liste = (l) => h('ol', {}, l.map((x) => h('li', {}, x)));
      function terminer(ok, code) {
        fini = true; zone.replaceChildren(); clearInterval(minuteur);
        const res = { ok, ok1: premier ? premier.ok : false, code1: premier ? premier.code : code, essais, similaire: !ok && !opts.unEssai, tempsEcoule: code === 'temps' && !!opts.fin };
        const note = premier && premier.ok && premier.note;
        if (ok && !note) setTimeout(() => resolve(res), 900); else zone.append(bouton('Suivant', () => resolve(res), 'primaire'));
        return res;
      }
      /* Après une erreur : une vidéo courte peut aider, si le sujet en a une. */
      const coupDePouce = () => (P.ui && P.ui.boutonVideo && opts.sujet ? h('div', { class: 'aideguide' }, h('span', { class: 'doux' }, 'Besoin d\'un coup de pouce ?'), P.ui.boutonVideo(opts.sujet, 'petit')) : null);
      function valider(rep) {
        if (fini) return;
        essais += 1; const r = exo.verifie(rep); if (!premier) premier = r;
        if (r.ok) { voir('ok', icone('ok'), ' Bien joué. ', r.note || ''); return terminer(true); }
        if (opts.unEssai || essais >= 2) {
          voir('ko', icone('ko'), ` Réponse attendue : ${exo.reponseAffichee}`, opts.mode === 'diagnostic' ? h('p', { class: 'doux' }, 'Noté. On regardera ça ensemble.') : liste(exo.corrige), coupDePouce());
          return terminer(false);
        }
        voir('ko', icone('ko'), ' Pas encore. ', exo.indice(r.code), h('p', { class: 'doux' }, 'Essaie encore.'), coupDePouce());
      }
      const saisie = exo.saisie.type === 'choix' ? zoneChoix(exo, valider) : exo.saisie.type === 'coefficients' ? zoneCoefficients(exo, valider) : zoneTexte(exo, valider);
      zone.append(saisie.noeud);
      const barreTemps = h('div', { class: 'barre temps', hidden: !(opts.limite || opts.fin) }, h('i', { style: 'width:100%' }));
      const debut = Date.now(); let minuteur = null;
      if (opts.limite || opts.fin) {
        minuteur = setInterval(() => {
          const total = opts.limite ? opts.limite * 1000 : opts.fin - debut; const reste = opts.limite ? total - (Date.now() - debut) : opts.fin - Date.now();
          barreTemps.firstChild.style.width = `${Math.max(0, (100 * reste) / total)}%`;
          if (reste <= 0 && !fini) { voir('ko', icone('ko'), ` Temps écoulé. Réponse attendue : ${exo.reponseAffichee}`); terminer(false, 'temps'); }
        }, 200);
        minuteurs.push(minuteur);
      }
      montrer(
        h('div', { class: 'entete' }, h('span', { class: 'doux' }, [opts.titre, opts.sousTitre].filter(Boolean).join(' · ')), h('span', { class: 'doux' }, opts.progression || ''),
          bouton('Quitter', () => { fini = true; reject(ABANDON); }, 'petit')),
        opts.pourcent != null ? h('div', { class: 'barre' }, h('i', { style: `width:${opts.pourcent}%` })) : null, barreTemps,
        h('div', { class: 'carte' },
          opts.contexte ? h('p', { class: 'enonce' }, opts.contexte) : null,
          opts.contexte ? h('p', { class: 'doux' }, 'Résous d\'abord sur papier, puis saisis ton résultat.') : null,
          h('p', { class: opts.contexte ? 'consigne' : 'enonce' }, exo.enonce),
          exo.tip ? h('div', { class: 'astuce' }, h('strong', {}, 'Astuce : '), exo.tip) : null, zone, retour));
      saisie.focus();
    });
  }
  async function poser(exo, opts) {
    if (exo.type !== 'etapes') return resoudre(exo, opts);
    let ok1 = true; let code1 = null; let ok = true; let essais = 0;
    for (let i = 0; i < exo.etapes.length; i++) {
      const r = await resoudre(exo.etapes[i], { ...opts, contexte: exo.enonce, sousTitre: `Étape ${i + 1} sur ${exo.etapes.length}` });
      essais += r.essais; if (!r.ok1 && ok1) { ok1 = false; code1 = r.code1; } if (!r.ok) ok = false;
    }
    return { ok, ok1, code1, essais, similaire: !ok && !opts.unEssai };
  }

  /* ---------- enregistrement et séance ---------- */
  function noter(mod, genId, comp, r, s, avecXP) {
    s.q += 1; if (s.journal) s.journal.push({ comp, nom: nomSujet(comp), ok: !!r.ok1, code: r.code1 });
    if (r.ok1) { s.ok += 1; s.serie += 1; s.serieMax = Math.max(s.serieMax, s.serie); } else s.serie = 0;
    const gain = avecXP && r.ok ? P.xpReponse(r.essais) : 0; s.xp += gain;
    maj((e) => P.ajouterXP(P.enregistrerReponse(e, { mod, gen: genId, comp, ok: r.ok1, code: r.code1, date: P.aujourdhui() }), gain));
  }
  const majDerniere = (e, patch) => ({ ...e, seances: e.seances.map((x, i) => (i === e.seances.length - 1 ? { ...x, ...patch } : x)), serieMax: Math.max(e.serieMax, patch.serie || 0) });

  /* Rappel des principes : montré systématiquement avant chaque série de questions. */
  function ecranRappel(r) {
    if (!r) return Promise.resolve();
    return new Promise((resolve, reject) => {
      montrer(h('div', { class: 'carte rappel' }, h('h2', {}, `Rappel : ${r.titre}`), h('p', { class: 'doux' }, 'Les principes à garder en tête pour la suite.'),
        h('ul', {}, r.points.map((p) => h('li', {}, p))), h('p', { class: 'doux' }, `Dans ton cours : ${r.pages}.`),
        P.ui && P.ui.boutonVideo ? P.ui.boutonVideo(r.sujet) : null, h('div', { style: 'height:10px' }),
        bouton('Compris, je me lance', () => resolve(), 'primaire')), bouton('Quitter', () => reject(ABANDON), 'petit'));
    });
  }
  async function jouerRevision(item, s, k, total) {
    const mod = registre[item.m]; const g = P.generateurs(mod).find((x) => x.id === item.g); if (!g) return;
    const cle = `${item.m}/${g.competence || item.g}`;
    if (s.dernierRappel !== cle) { await ecranRappel(P.rappelDe(mod, g.competence)); s.dernierRappel = cle; }
    const r = await poser(g.genere(P.rng(graine())), { mode: 'revision', sujet: g.competence || item.g, titre: 'Révision', progression: `${k} sur ${total}`, pourcent: (100 * (k - 1)) / total });
    noter(item.m, item.g, g.competence || item.g, r, s, true);
    maj((e) => P.resultatRevision(e, { m: item.m, g: item.g, c: item.c, ok: r.ok, date: P.aujourdhui() }));
  }
  function intro(titre, lignes, action, libelle) {
    return new Promise((resolve, reject) => {
      montrer(h('div', { class: 'carte' }, h('h2', {}, titre), lignes.map((l) => h('p', {}, l)), bouton(libelle, () => resolve(), 'primaire')), bouton('Retour', () => reject(ABANDON), 'petit'));
    });
  }
  const totalQuestions = (mod) => mod.maillons.reduce((t, x) => t + P.nbQuestions(x), 0);
  /* Ce qu'un diagnostic teste : chaque point, son nombre de questions et l'idée de base qu'on y vérifie. */
  const contenuDiagnostic = (mod) => h('ol', { class: 'contenu' }, mod.maillons.map((x) => h('li', {}, h('strong', {}, x.titre), h('span', { class: 'doux' }, ` (${P.nbQuestions(x)} question${P.nbQuestions(x) > 1 ? 's' : ''})`), h('p', { class: 'doux' }, x.rappel.points[0]))));
  async function jouerDiagnostic(mod, s) {
    await new Promise((resolve, reject) => montrer(h('div', { class: 'carte' }, h('h2', {}, mod.titre), h('p', {}, mod.description),
      h('p', {}, `${mod.maillons.length} points, ${totalQuestions(mod)} questions. Une seule chance par question. Pas de note.`), h('p', {}, 'Voici ce que je vais tester :'), contenuDiagnostic(mod),
      h('p', { class: 'doux' }, 'Je cherche juste où ça coince.'), bouton('Commencer', () => resolve(), 'primaire')), bouton('Retour', () => reject(ABANDON), 'petit')));
    const resultats = {}; const ordre = mod.maillons.map((m) => m.id); let n; let k = 0;
    while ((n = P.maillonSuivant(mod.maillons, resultats))) {
      if (n.index === 0) await ecranRappel(P.rappelDe(mod, n.maillon.id));
      const g = n.maillon.generateurs[n.index]; k += 1;
      const r = await poser(g.genere(P.rng(graine())), { mode: 'diagnostic', sujet: n.maillon.id, unEssai: true, titre: n.maillon.titre, progression: `Question ${k}`, pourcent: (100 * ordre.indexOf(n.maillon.id)) / ordre.length });
      noter(mod.id, g.id, n.maillon.id, r, s, false);
      const cur = resultats[n.maillon.id] || { ok: 0, t: 0, codes: [] };
      resultats[n.maillon.id] = { ok: cur.ok + (r.ok1 ? 1 : 0), t: cur.t + 1, codes: r.code1 ? [...cur.codes, r.code1] : cur.codes };
    }
    maj((e) => P.enregistrerDiagnostic(e, mod.discipline, ordre, resultats, P.aujourdhui()));
    maj((e) => P.ajouterXP(e, 30)); s.xp += 30;
    await ecranDiagnostic(mod);
  }
  function ecranDiagnostic(mod) {
    const d = etat.diag[mod.discipline]; const nom = (id) => mod.maillons.find((m) => m.id === id).titre;
    const phrase = d.premier ? `Point à travailler en premier : ${nom(d.premier)}.` : 'Aucun point faible trouvé. Beau match.';
    const libelles = { solide: 'Solide', fragile: 'Fragile', casse: 'À travailler', non_teste: 'Pas testé' };
    return new Promise((resolve) => montrer(h('div', { class: 'carte' }, h('h2', {}, 'Résultat de la détection'), h('p', {}, phrase),
      d.ordre.map((id) => h('div', {}, h('span', { class: `puce ${d.maillons[id].statut}` }, libelles[d.maillons[id].statut]), ` ${nom(id)}`, d.maillons[id].ok != null ? ` (${d.maillons[id].ok}/${d.maillons[id].t})` : '')),
      h('p', { class: 'doux' }, 'Ton père verra le détail dans le bilan.'), bouton('Continuer', () => resolve(), 'primaire'))));
  }
  async function jouerFormat(mod, formatId, s) {
    const f = P.FORMATS[formatId]; const gens = P.generateurs(mod);
    await ecranRappel(P.rappelDe(mod, null));
    await intro(f.nom, [f.desc], null, 'Coup d\'envoi');
    const fin = f.duree ? Date.now() + f.duree * 1000 : null; const nb = f.questions || Infinity; const rng = P.rng(graine());
    for (let i = 0; i < nb && (!fin || Date.now() < fin); i++) {
      const g = rng.pick(gens);
      const opts = { mode: formatId, sujet: g.competence || g.id, titre: f.nom, unEssai: formatId !== 'serie', limite: f.limite, fin, progression: f.questions ? `${i + 1} sur ${f.questions}` : '', pourcent: f.questions ? (100 * i) / f.questions : null };
      const r = await poser(g.genere(P.rng(graine())), opts);
      noter(mod.id, g.id, g.competence || g.id, r, s, true);
      if (r.similaire) { const r2 = await poser(g.genere(P.rng(graine())), { ...opts, titre: `${f.nom} · un autre comme ça` }); noter(mod.id, g.id, g.competence || g.id, r2, s, true); }
    }
  }
  /* Nom lisible d'un sujet : le titre du point de diagnostic qui porte cet identifiant. */
  const nomSujet = (id) => {
    for (const m of Object.values(registre)) { const x = (m.maillons || []).find((y) => y.id === id); if (x) return x.titre; }
    return String(id).replace(/_/g, ' ');
  };
  /* Résumé structuré pour le courriel : niveau, régularité, points faibles, erreurs fréquentes, diagnostics. */
  function bilanDetail() {
    const b = P.bilan(etat, P.aujourdhui());
    return {
      xp: b.xp, division: b.division, serie: b.serie, joursActifs: b.joursActifs, seances7: b.seances7, terminees7: b.terminees7,
      faibles: b.competences.filter((c) => c.t > 0 && c.ok < c.t).slice(0, 5).map((c) => ({ nom: nomSujet(c.id), ok: c.ok, t: c.t })),
      erreurs: b.erreurs.map((x) => ({ libelle: x.libelle, n: x.n })),
      diagnostics: Object.entries(b.diagnostics).map(([p, d]) => ({ nom: p, date: d.date, premier: d.premier ? nomSujet(d.premier) : null })),
      videos: Object.values(b.videos).reduce((a, n) => a + n, 0),
    };
  }
  /* Message au parent : une séance ou un diagnostic, détail des exercices et résumé. Jamais bloquant. */
  function rapporterSeance(s, fin) {
    if (!s.q || !P.ui.rapport) return;
    P.ui.rapport.envoyer(P.rapportOutils.seance({ nature: s.nature, libelle: s.libelle, q: s.q, ok: s.ok, xp: s.xp, serieMax: s.serieMax, duree: Math.round((Date.now() - s.t0) / 1000), fin, journal: s.journal }));
  }
  function libelleSeance(plan) {
    const n = plan.nouveaute; const mod = n && registre[n.module];
    const nouveaute = !n ? '' : n.type === 'diagnostic' ? mod.titre : `${P.FORMATS[n.format].nom} : ${mod.titre}`;
    return [plan.revision.length ? `${plan.revision.length} révision(s)` : '', nouveaute].filter(Boolean).join(', puis ');
  }
  function terminerSeance(s, fin) {
    const date = P.aujourdhui(); const bonus = fin ? P.xpFinSeance(s.serieMax) : 0; let nouveaux = [];
    maj((e) => { const x = majDerniere(P.ajouterXP(e, bonus), { q: s.q, ok: s.ok, t: Math.round((Date.now() - s.t0) / 1000), fin, serie: s.serieMax }); const r = P.evaluerTrophees(x, date); nouveaux = r.nouveaux; return r.etat; });
    s.xp += bonus;
    rapporterSeance(s, fin);
    if (!fin) return accueil();
    montrer(h('div', { class: 'carte' }, h('h2', {}, 'Fin du match'), h('p', {}, `${s.ok} bonnes réponses sur ${s.q} au premier essai.`), h('p', {}, `+${s.xp} XP. Tu es en ${P.division(etat.xp)}.`),
      nouveaux.length ? h('p', {}, icone('coupe'), ` Trophée : ${nouveaux.join(', ')}.`) : null, bouton('Retour au vestiaire', accueil, 'primaire')));
  }
  async function lancerSeance(forceDiag) {
    const date = P.aujourdhui();
    const plan = forceDiag ? { revision: [], nouveaute: { type: 'diagnostic', module: forceDiag, format: 'diagnostic' } } : P.planifierSeance(etat, date, registre);
    if (!plan.revision.length && !plan.nouveaute) return montrer(h('div', { class: 'carte' }, h('p', {}, 'Rien à jouer aujourd\'hui. Demande à ton père le prochain module.'), bouton('Retour', accueil, 'primaire')));
    maj((e) => P.enregistrerSeance(e, { d: date, f: plan.nouveaute ? plan.nouveaute.format : 'revision', q: 0, ok: 0, t: 0, fin: false, serie: 0 }));
    const s = { q: 0, ok: 0, serie: 0, serieMax: 0, xp: 0, t0: Date.now(), journal: [], libelle: libelleSeance(plan), nature: plan.nouveaute && plan.nouveaute.type === 'diagnostic' ? 'diagnostic' : 'seance' };
    try {
      const compDe = (x) => { const g = registre[x.m] && P.generateurs(registre[x.m]).find((y) => y.id === x.g); return `${x.m}/${(g && g.competence) || x.g}`; };
      plan.revision.sort((a, b) => (compDe(a) < compDe(b) ? -1 : compDe(a) > compDe(b) ? 1 : 0));
      for (let i = 0; i < plan.revision.length; i++) await jouerRevision(plan.revision[i], s, i + 1, plan.revision.length);
      if (plan.nouveaute) {
        const mod = registre[plan.nouveaute.module];
        if (plan.nouveaute.type === 'diagnostic') await jouerDiagnostic(mod, s); else await jouerFormat(mod, plan.nouveaute.format, s);
      }
    } catch (err) { if (err !== ABANDON) throw err; return terminerSeance(s, false); }
    terminerSeance(s, true);
  }

  /* ---------- accueil ---------- */
  const tuile = (ico, titre, texte, action, large) => h('button', { type: 'button', class: `tuile${large ? ' large' : ''}`, onclick: action },
    h('span', { class: 'tuile-ico' }, icone(ico)), h('span', { class: 'tuile-titre' }, titre), texte ? h('span', { class: 'tuile-texte' }, texte) : null);
  function accueil() {
    const date = P.aujourdhui(); const plan = P.planifierSeance(etat, date, registre); const seuil = P.prochainSeuil(etat.xp);
    const resume = plan.nouveaute ? `${plan.revision.length} révision(s), puis ${P.FORMATS[plan.nouveaute.format].nom.toLowerCase()} : ${registre[plan.nouveaute.module].titre}.` : plan.revision.length ? `${plan.revision.length} révision(s) à faire.` : 'Rien de prévu aujourd\'hui.';
    const diags = P.ordreDiagnostics(registre).map((id) => {
      const m = registre[id]; const fait = etat.diag[m.discipline]; const nbQ = totalQuestions(m);
      return h('div', { class: 'diag' },
        h('div', { class: 'ligne espace' }, h('span', {}, m.titre, fait ? h('span', { class: 'puce solide' }, 'Fait') : null), bouton(fait ? 'Refaire' : 'Lancer', () => lancerSeance(id), 'petit')),
        h('p', { class: 'doux' }, `${m.maillons.length} points, ${nbQ} questions.`),
        h('details', {}, h('summary', {}, 'Voir ce qui sera testé'), contenuDiagnostic(m)));
    });
    const serie = P.serieJours(etat, date); const nbTrophees = Object.keys(etat.trophees).length;
    montrer(
      P.ui && P.ui.banniereMaj ? P.ui.banniereMaj() : null,
      avertissement ? h('div', { class: 'alerte' }, avertissement) : null, !stockageOk ? h('div', { class: 'alerte' }, 'La sauvegarde ne marche pas. Ouvre l\'application depuis l\'icône de l\'écran d\'accueil.') : null,
      erreursChargement.length ? h('div', { class: 'alerte' }, erreursChargement.join(' ; ')) : null,
      h('h1', {}, 'Mon parcours'),
      h('div', { class: 'carte niveau' },
        h('div', { class: 'ligne espace' }, h('div', {}, h('div', { class: 'label' }, 'Niveau'), h('strong', { class: 'niveau-nom' }, P.division(etat.xp))), h('div', { class: 'xp' }, h('strong', {}, String(etat.xp)), ' XP')),
        seuil ? h('div', { class: 'barre', role: 'progressbar', 'aria-valuenow': etat.xp, 'aria-valuemax': seuil }, h('i', { style: `width:${Math.min(100, (100 * etat.xp) / seuil)}%` })) : null,
        h('p', { class: 'doux' }, seuil ? `Prochain palier à ${seuil} XP.` : 'Niveau maximum atteint.'),
        h('div', {}, h('span', { class: 'puce' }, `Série : ${serie} jour${serie > 1 ? 's' : ''}`), h('span', { class: 'puce' }, `Trophées : ${nbTrophees}`))),
      h('div', { class: 'carte hero' }, h('div', { class: 'label' }, "Aujourd'hui · 15 minutes"), h('h2', {}, 'Séance du jour'), h('p', {}, resume), P.ui.rapport && P.ui.rapport.actif() ? h('p', { class: 'doux' }, 'Ton père reçoit tes résultats par e-mail après chaque séance.') : null, bouton('Jouer', () => lancerSeance(), 'primaire')),
      h('div', { class: 'tuiles' },
        tuile('equation', 'Je coince sur une équation en maths', 'Tape-la ou prends-la en photo. Je te guide pas à pas.', () => { if (P.ui.guide) P.ui.guide(); }, true),
        tuile('cloche', 'Rappel quotidien', 'Une notification chaque jour.', () => { if (P.ui.rappel) P.ui.rappel(); }),
        tuile('bilan', 'Bilan parent', 'Résultats et export.', bilanParent)),
      h('div', { class: 'carte' }, h('h2', {}, 'Détection de talents'), h('p', { class: 'doux' }, 'Je cherche où ça coince.'), ...diags),
      P.ui && P.ui.carteMaj ? P.ui.carteMaj() : null);
    surAccueil = true;
  }

  /* ---------- bilan parent, export, import ---------- */
  async function copier(texte) {
    try { await navigator.clipboard.writeText(texte); return 'Copié.'; } catch (e) { /* repli ci-dessous */ }
    const ta = h('textarea', { readonly: true }, texte); document.body.append(ta); ta.select();
    try { return document.execCommand('copy') ? 'Copié.' : 'Sélectionne le texte et copie-le à la main.'; } catch (e) { return 'Sélectionne le texte et copie-le à la main.'; } finally { ta.remove(); }
  }
  function bilanParent() {
    const date = P.aujourdhui(); const b = P.bilan(etat, date); const texte = P.exporter(etat, date); const etatMsg = h('p', { class: 'doux', 'aria-live': 'polite' });
    const sauve = etat.flags.dernierExport; const jours = sauve ? P.ecartJours(sauve, date) : null;
    const importZone = h('textarea', { placeholder: 'Colle ici un texte exporté', 'aria-label': 'Texte à importer' });
    const retourImport = h('p', { class: 'doux', 'aria-live': 'polite' });
    const importer = () => {
      try {
        const nouveau = P.importer(importZone.value, date);
        retourImport.replaceChildren(`Trouvé : ${nouveau.xp} XP, ${nouveau.seances.length} séances. `, bouton('Remplacer ma progression', () => { maj(() => nouveau); accueil(); }, 'petit'));
      } catch (e) { retourImport.textContent = e.message; }
    };
    const pourcent = (a, t) => (t ? `${Math.round((100 * a) / t)} %` : 'Je ne sais pas');
    montrer(
      h('div', { class: 'entete' }, h('h1', {}, 'Bilan parent'), bouton('Retour', accueil, 'petit')),
      h('div', { class: 'carte' }, h('h2', {}, 'Régularité'), h('p', {}, `7 derniers jours : ${b.joursActifs} jour(s) actif(s), ${b.seances7} séance(s), ${b.terminees7} terminée(s) (${pourcent(b.terminees7, b.seances7)}).`),
        h('p', {}, `Série en cours : ${b.serie} jour(s). ${b.division}, ${b.xp} XP.`)),
      h('div', { class: 'carte' }, h('h2', {}, 'Formats de jeu'), Object.keys(b.formats).length ? h('table', {}, h('tr', {}, h('th', {}, 'Format'), h('th', {}, 'Démarrées'), h('th', {}, 'Terminées')),
        Object.entries(b.formats).map(([f, v]) => h('tr', {}, h('td', {}, P.FORMATS[f] ? P.FORMATS[f].nom : f), h('td', {}, v.dem), h('td', {}, `${v.fin} (${pourcent(v.fin, v.dem)})`)))) : h('p', {}, 'Je ne sais pas : aucune séance.')),
      h('div', { class: 'carte' }, h('h2', {}, 'Diagnostics'), Object.keys(b.diagnostics).length ? Object.entries(b.diagnostics).map(([p, d]) => h('p', {}, `${p} (${d.date}) : ${d.premier ? `premier maillon à travailler = ${d.premier}` : 'aucun maillon faible détecté'}.`)) : h('p', {}, 'Je ne sais pas : aucun diagnostic fait.')),
      h('div', { class: 'carte' }, h('h2', {}, 'Compétences (premier essai)'), b.competences.length ? h('table', {}, b.competences.map((c) => h('tr', {}, h('td', {}, c.id), h('td', {}, `${c.ok}/${c.t}`), h('td', {}, pourcent(c.ok, c.t))))) : h('p', {}, 'Je ne sais pas : aucune réponse enregistrée.')),
      h('div', { class: 'carte' }, h('h2', {}, 'Erreurs fréquentes'), b.erreurs.length ? b.erreurs.map((x) => h('p', {}, `${x.libelle} : ${x.n} fois.`)) : h('p', {}, 'Je ne sais pas : aucune erreur enregistrée.'),
        h('p', { class: 'doux' }, `Révisions en attente : ${b.revisionsEnAttente}.`)),
      h('div', { class: 'carte' }, h('h2', {}, 'Sauvegarde et export'),
        h('p', { class: jours == null || jours > 7 ? 'alerte' : 'doux' }, sauve ? `Dernier export il y a ${jours} jour(s).` : 'Aucun export fait. Fais-en un chaque semaine.'),
        h('div', { class: 'ligne' }, bouton('Copier', async () => { etatMsg.textContent = await copier(texte); maj((e) => ({ ...e, flags: { ...e.flags, dernierExport: date } })); }, 'petit'),
          navigator.share ? bouton('Partager', async () => { try { await navigator.share({ text: texte }); maj((e) => ({ ...e, flags: { ...e.flags, dernierExport: date } })); etatMsg.textContent = 'Partagé.'; } catch (e) { etatMsg.textContent = 'Partage annulé.'; } }, 'petit') : null),
        etatMsg, h('textarea', { readonly: true, 'aria-label': 'Texte exporté' }, texte), h('p', { class: 'doux' }, `${texte.length} caractères sur ${P.LIMITE_EXPORT}.`),
        h('h3', {}, 'Importer'), importZone, bouton('Lire ce texte', importer, 'petit'), retourImport));
  }

  /* ---------- démarrage ---------- */
  const charger = (f) => new Promise((ok, ko) => { const s = document.createElement('script'); s.src = f + P.majOutils.requeteVersion(globalThis.PPC_VERSION); s.onload = ok; s.onerror = () => ko(new Error(`Fichier introuvable : ${f}`)); document.head.append(s); });
  async function demarrer() {
    try { etat = P.migrer(lireStockage(), P.aujourdhui()); } catch (e) {
      try { localStorage.setItem('ppc.copie.abimee', localStorage.getItem(P.CLE) || ''); } catch (err) { /* copie impossible */ }
      avertissement = `Ta sauvegarde n'a pas pu être lue (${e.message}). Une copie est gardée. Démarrage à neuf.`; etat = P.etatVide(P.aujourdhui());
    }
    for (const m of globalThis.CATALOGUE) { try { await charger(m.fichier); } catch (e) { erreursChargement.push(e.message); } }
    globalThis.PPC_REGISTRE = registre;
    sauver(etat); accueil();
  }
  /* Outils partagés avec les écrans complémentaires (guide d'équations). */
  P.ui = { h, bouton, icone, montrer, accueil, maj, surAccueil: () => surAccueil, resume: () => P.texteLisible(etat, P.aujourdhui()).split('\n'), bilanDetail };

  /* Bascule clair / sombre, comme sur le site : le choix est gardé sur cet appareil. */
  const boutonTheme = document.getElementById('theme');
  if (boutonTheme) boutonTheme.addEventListener('click', () => {
    const racineHtml = document.documentElement;
    const actuel = racineHtml.dataset.theme || (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    const suivant = actuel === 'dark' ? 'light' : 'dark';
    racineHtml.dataset.theme = suivant;
    try { localStorage.setItem('ppc_theme', suivant); } catch (e) { /* préférence non gardée */ }
  });
  demarrer();
})();
