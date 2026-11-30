/* Écrans du guide « Je coince sur une équation » : saisie au clavier mathématique, plan, étapes, bilan. */
(function () {
  'use strict';
  const P = globalThis.PPC;
  const ui = P.ui;
  if (!ui) return;
  const { h, bouton, icone, montrer } = ui;
  const ABANDON = { abandon: true };
  const EXEMPLES = ['2x + 3 = 11', '3(x − 2) = 2x + 5', 'x² − 5x + 6 = 0', 'x/(x − 3) = 3/(x − 3)', 'x³ − 6x² + 11x − 6 = 0'];

  /* ---------- clavier mathématique : tout se tape du pouce, sans changer de clavier ---------- */
  const TOUCHES = {
    equation: ['7', '8', '9', '(', ')', '⌫', '4', '5', '6', '+', '−', 'C', '1', '2', '3', '×', '/', '=', '0', ',', 'x', '²', '³'],
    ensemble: ['7', '8', '9', '{', '}', '⌫', '4', '5', '6', ';', '−', 'C', '1', '2', '3', '/', '∅', '≠', '0', ','],
    fraction: ['7', '8', '9', '⌫', '4', '5', '6', '−', 'C', '1', '2', '3', '/', '0', ','],
    entiers: ['7', '8', '9', '⌫', '4', '5', '6', ',', '−', 'C', '1', '2', '3', '0'],
  };
  TOUCHES.expression = TOUCHES.equation; TOUCHES.nombre = TOUCHES.fraction;
  const NOMS = { '⌫': 'Effacer le dernier signe', C: 'Tout effacer', '²': 'au carré', '³': 'au cube', '×': 'fois', '/': 'barre de fraction', '−': 'moins', '(': 'parenthèse ouvrante', ')': 'parenthèse fermante', ',': 'virgule', '∅': 'ensemble vide', '≠': 'différent de', ';': 'point-virgule', '=': 'égale' };

  function taper(champ, t) {
    const d = champ.selectionStart == null ? champ.value.length : champ.selectionStart; const f = champ.selectionEnd == null ? d : champ.selectionEnd;
    if (t === '⌫') { if (d !== f) champ.setRangeText('', d, f, 'end'); else if (d > 0) champ.setRangeText('', d - 1, d, 'end'); }
    else if (t === 'C') champ.value = '';
    else champ.setRangeText(t, d, f, 'end');
    champ.dispatchEvent(new Event('input')); champ.focus();
  }
  function apercu(type, t) {
    if (!String(t).trim()) return '';
    try {
      if (type === 'equation') { P.lireEquation(t); return `Je lis : ${P.joli(t)}`; }
      if (type === 'expression') { P.lireExpression(String(t).split('=')[0]); return `Je lis : ${P.joli(t)}`; }
      if (type === 'ensemble') { const r = P.lireEnsemble(t); return r ? `Je lis : ${r.vide ? 'S = ∅' : P.ecrireEnsemble(r.vals)}` : 'Je ne comprends pas cette écriture.'; }
      if (type === 'entiers') { const v = P.guideOutils.lireEntiers(t); return v ? `Je lis : ${v.map((n) => String(n).replace('-', '−')).join(' ; ')}` : 'Écris des nombres entiers séparés par des virgules.'; }
      const r = P.Frac.lire(String(t).replace(/^\s*x\s*=\s*/i, ''));
      return r ? `Je lis : ${r.frac.affiche()}` : 'Écris un nombre ou une fraction, comme 3/4.';
    } catch (e) { if (e instanceof P.ErreurLecture) return e.message; throw e; }
  }
  /* Champ + aperçu + clavier. Sur téléphone le clavier natif reste caché : le nôtre est plus rapide. */
  function saisie(type, surValider) {
    const tactile = !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
    const champ = h('input', { type: 'text', class: 'saisie', inputmode: tactile ? 'none' : 'text', autocomplete: 'off', autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false', enterkeyhint: 'done', 'aria-label': 'Ta réponse' });
    const vue = h('div', { class: 'apercu', 'aria-live': 'polite' });
    champ.addEventListener('input', () => { vue.textContent = apercu(type, champ.value); });
    champ.addEventListener('keydown', (e) => { if (e.key === 'Enter' && champ.value.trim()) surValider(champ.value); });
    const clavier = h('div', { class: 'clavier', role: 'group', 'aria-label': 'Clavier mathématique' },
      (TOUCHES[type] || TOUCHES.equation).map((t) => h('button', { type: 'button', class: `touche${t === '⌫' || t === 'C' ? ' action' : ''}`, 'aria-label': NOMS[t] || t, onpointerdown: (e) => e.preventDefault(), onclick: () => taper(champ, t) }, t)));
    const natif = tactile ? bouton('Utiliser le clavier du téléphone', () => { champ.setAttribute('inputmode', 'text'); champ.focus(); }, 'petit') : null;
    return { champ, vue, clavier, natif };
  }

  /* ---------- 1. saisie de l'équation ---------- */
  /* Lance le guide ; renvoie un message si l'équation est refusée (utilisé aussi par la photo). */
  function lancerTexte(texte) {
    const plan = P.planifierEquation(texte);
    if (!plan.ok) return plan.message;
    ecranPlan(plan);
    return '';
  }
  function ecranSaisie(depart) {
    const alerte = h('div', { class: 'alerte', hidden: true, role: 'alert' });
    const lancer = (texte) => { const m = lancerTexte(texte); if (m) { alerte.hidden = false; alerte.textContent = m; } };
    const s = saisie('equation', lancer);
    if (depart) { s.champ.value = depart; s.champ.dispatchEvent(new Event('input')); }
    montrer(
      h('div', { class: 'entete' }, h('span', { class: 'doux' }, 'Guide équation'), bouton('Retour', ui.accueil, 'petit')),
      h('h1', {}, 'Je coince sur une équation'),
      h('p', {}, 'Tape ton équation de maths. Je te guide pas à pas, avec rappels et conseils.'),
      ui.photo ? h('div', { class: 'carte' }, h('h2', {}, 'Elle est sur ta feuille ?'), h('p', { class: 'doux' }, 'Prends-la en photo, puis choisis celle sur laquelle tu bloques.'),
        bouton('Prendre une photo de mon équation', () => ui.photo.demarrer({ retour: () => ecranSaisie(), valider: lancerTexte }), 'plein', 'appareil')) : null,
      h('div', { class: 'carte' },
        h('div', { class: 'unite' }, 'Ton équation'), s.champ, s.vue, s.clavier, s.natif,
        alerte, h('div', { class: 'exemples' }, h('span', { class: 'doux' }, 'Pas d\'idée ? Essaie un exemple :'),
          h('div', { class: 'aide' }, EXEMPLES.map((x) => h('button', { type: 'button', class: 'btn petit', onclick: () => { s.champ.value = x; s.champ.dispatchEvent(new Event('input')); alerte.hidden = true; } }, x)))),
        bouton("C'est parti", () => { if (s.champ.value.trim()) lancer(s.champ.value); else { alerte.hidden = false; alerte.textContent = "Tape d'abord ton équation."; } }, 'primaire')));
    s.champ.focus();
  }

  /* ---------- 2. plan ---------- */
  function ecranPlan(plan) {
    montrer(
      h('div', { class: 'entete' }, h('span', { class: 'doux' }, plan.type), bouton('Retour', () => ecranSaisie(plan.eq), 'petit')),
      h('div', { class: 'carte' }, h('div', { class: 'unite' }, 'Ton équation'), h('p', { class: 'etat' }, plan.eq),
        h('h2', {}, `Voici le plan en ${plan.etapes.length} étape${plan.etapes.length > 1 ? 's' : ''}`),
        h('ol', { class: 'plan' }, plan.etapes.map((e) => h('li', {}, e.titre))),
        h('p', { class: 'doux' }, 'À chaque étape : un rappel, un conseil, et deux boutons si tu coinces.'),
        bouton('Commencer', () => parcourir(plan), 'primaire')));
  }

  /* ---------- 3. une étape ---------- */
  function ecranEtape(plan, i, precedent) {
    const s = plan.etapes[i]; const n = plan.etapes.length;
    return new Promise((resolve, reject) => {
      let essais = 0; let fini = false; const codes = [];
      const retour = h('div', { class: 'retour', hidden: true, 'aria-live': 'polite' });
      const zone = h('div', {}); const aide = h('div', { class: 'aideguide' });
      const terminer = (statut) => { if (!fini) { fini = true; resolve({ id: s.id, titre: s.titre, statut, essais, codes }); } };
      const voir = (cls, ...c) => { retour.hidden = false; retour.className = `retour ${cls}`; retour.replaceChildren(...c.filter(Boolean)); };
      const suivant = (statut, libelle) => { zone.replaceChildren(); aide.replaceChildren(); zone.append(bouton(libelle, () => terminer(statut), 'primaire')); };
      function valider(rep) {
        if (fini) return;
        essais += 1; const r = s.verifie(rep);
        if (r.ok) { voir('ok', icone('ok'), ' Bien joué. ', r.note || ''); suivant('ok', i + 1 < n ? 'Étape suivante' : 'Voir la solution'); return; }
        codes.push(r.code);
        voir('ko', icone('ko'), ' Pas encore. ', r.detail || s.indice(r.code), essais >= 2 ? h('p', { class: 'doux' }, "Besoin d'aide ? Utilise « Montre-moi et explique-moi » en dessous.") : null);
      }
      function montreMoi() {
        voir('ok', h('strong', {}, 'Voici comment faire'), h('ol', {}, s.explication.map((l) => h('li', {}, l))), s.reponseAffichee ? h('p', {}, h('strong', {}, 'Résultat : '), s.reponseAffichee) : null);
        suivant('montre', "J'ai compris, étape suivante");
      }
      if (s.saisie.type === 'info') {
        voir('ok', h('strong', {}, 'À savoir'), h('ol', {}, s.explication.map((l) => h('li', {}, l))), s.reponseAffichee ? h('p', {}, h('strong', {}, 'Résultat : '), s.reponseAffichee) : null);
        zone.append(bouton(i + 1 < n ? 'Étape suivante' : 'Voir la solution', () => terminer('info'), 'primaire'));
      } else if (s.saisie.type === 'choix') {
        zone.append(h('div', { class: 'choix' }, s.saisie.options.map((o) => bouton(o.texte, () => valider(o.id)))));
      } else {
        const sa = saisie(s.saisie.type, valider);
        zone.append(sa.champ, sa.vue, sa.clavier, sa.natif, bouton('Valider', () => { if (sa.champ.value.trim()) valider(sa.champ.value); }, 'primaire'));
        setTimeout(() => sa.champ.focus(), 0);
      }
      if (s.saisie.type !== 'info') {
        aide.append(ui.boutonVideo ? ui.boutonVideo(s.id) : null, bouton('Montre-moi et explique-moi', montreMoi, 'plein'), bouton("Je n'ai pas trouvé, passe à la suite", () => terminer('passe'), 'plein'));
      }
      montrer(
        h('div', { class: 'entete' }, h('span', { class: 'doux' }, `Étape ${i + 1} sur ${n} : ${s.titre}`), bouton('Quitter', () => reject(ABANDON), 'petit')),
        h('div', { class: 'barre' }, h('i', { style: `width:${(100 * i) / n}%` })),
        precedent ? h('div', { class: 'alerte' }, `Tu as passé l'étape « ${precedent.titre} ». Voici le résultat attendu : ${precedent.resultat}`) : null,
        h('div', { class: 'carte' },
          h('div', { class: 'unite' }, 'Où on en est'), h('p', { class: 'etat' }, s.etat),
          h('div', { class: 'rappel-guide' }, h('strong', {}, 'Rappel'), h('ul', {}, s.rappel.map((r) => h('li', {}, r)))),
          s.conseil ? h('div', { class: 'astuce' }, h('strong', {}, 'Conseil : '), s.conseil) : null,
          h('p', { class: 'consigne' }, s.consigne), zone, retour, aide));
    });
  }

  /* ---------- 4. parcours, solution, enregistrement ---------- */
  async function parcourir(plan) {
    const journal = []; let precedent = null; let abandon = false;
    try {
      for (let i = 0; i < plan.etapes.length; i++) {
        const r = await ecranEtape(plan, i, precedent);
        journal.push(r);
        precedent = r.statut === 'passe' ? { titre: plan.etapes[i].titre, resultat: plan.etapes[i].reponseAffichee || plan.etapes[i].etatApres } : null;
      }
    } catch (e) { if (e !== ABANDON) throw e; abandon = true; }
    const comptes = (st) => journal.filter((j) => j.statut === st).length;
    const rec = { d: P.aujourdhui(), t: plan.type, eq: plan.eq, n: plan.etapes.length, ok: comptes('ok'), mt: comptes('montre'), ps: comptes('passe'), fin: !abandon, steps: journal.filter((j) => j.statut !== 'info') };
    ui.maj((e) => P.enregistrerGuide(e, rec));
    if (ui.rapport) ui.rapport.envoyer(P.rapportOutils.guide({ plan, rec, journal }));
    if (abandon) return ui.accueil();
    ecranFin(plan, journal, rec);
  }
  function ecranFin(plan, journal, rec) {
    const libelles = { ok: 'Réussi seul', montre: 'Montré', passe: 'Passé', info: 'Info' };
    montrer(
      h('div', { class: 'carte' }, h('h2', {}, 'Solution'), h('p', { class: 'etat' }, plan.solution.texte),
        plan.solution.irr ? h('p', { class: 'doux' }, 'Les solutions avec √ restent écrites ainsi : ce sont des valeurs exactes.') : null,
        h('p', {}, `${rec.ok} étape${rec.ok > 1 ? 's' : ''} réussie${rec.ok > 1 ? 's' : ''} seul, ${rec.mt} montrée${rec.mt > 1 ? 's' : ''}, ${rec.ps} passée${rec.ps > 1 ? 's' : ''}.`),
        h('div', {}, journal.map((j) => h('div', {}, h('span', { class: `puce ${j.statut === 'ok' ? 'solide' : j.statut === 'montre' ? 'fragile' : j.statut === 'passe' ? 'casse' : ''}` }, libelles[j.statut]), ` ${j.titre}`))),
        h('p', { class: 'doux' }, 'Les étapes montrées ou passées sont celles à retravailler. Ton père les verra dans le bilan.')),
      bouton('Une autre équation', () => ecranSaisie(), 'primaire'), h('div', { style: 'height:10px' }), bouton("Retour à l'accueil", ui.accueil, 'plein'));
  }

  ui.saisie = saisie;
  ui.guide = () => ecranSaisie();
})();
