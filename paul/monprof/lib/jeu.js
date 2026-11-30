/* Formats de jeu et planification de la séance du jour (15 minutes). Logique pure. */
(function (G) {
  const P = (G.PPC = G.PPC || {});
  const FORMATS = {
    serie: { nom: 'Série de victoires', desc: '8 exercices. Enchaîne les bonnes réponses.', questions: 8 },
    tirs: { nom: 'Tirs au but', desc: '5 tirs, 30 secondes chacun.', questions: 5, limite: 30 },
    chrono: { nom: 'Contre-la-montre', desc: '3 minutes. Marque le plus possible.', duree: 180 },
    diagnostic: { nom: 'Détection de talents', desc: "Je cherche ton point faible. Pas de piège, pas de note.", questions: null },
    gala: { nom: 'Match de gala', desc: 'Épreuve de fin de module.', questions: 12 },
  };
  const ROTATION = ['serie', 'tirs', 'chrono'];
  const ORDRE_DIAGNOSTICS = ['diag-chimie', 'diag-outils', 'diag-maths'];
  /* Les trois premiers dans l'ordre pédagogique, puis tout nouveau diagnostic dans l'ordre du catalogue : une nouvelle matière apparaît sans toucher au moteur. */
  const ordreDiagnostics = (registre) => [...ORDRE_DIAGNOSTICS.filter((id) => registre[id]), ...Object.keys(registre).filter((id) => registre[id].type === 'diagnostic' && !ORDRE_DIAGNOSTICS.includes(id))];
  const QUESTIONS_PAR_MAILLON = 2;
  const MAX_REVISIONS = 5;

  /* Rotation : on propose le format le moins joué, dans l'ordre en cas d'égalité. */
  function formatDuJour(etat) {
    const compte = (f) => etat.seances.filter((s) => s.f === f).length;
    return ROTATION.slice().sort((a, b) => compte(a) - compte(b) || ROTATION.indexOf(a) - ROTATION.indexOf(b))[0];
  }
  function xpReponse(essai) { return essai === 1 ? 10 : essai === 2 ? 5 : 0; }
  const xpFinSeance = (serie) => 20 + Math.min(serie, 10);

  const nbQuestions = (m) => m.questions || QUESTIONS_PAR_MAILLON;
  /* Maillon suivant d'un diagnostic en cours : 2 questions par maillon (ou m.questions),
     arrêt au premier maillon cassé, sauf si le maillon est déclaré non bloquant (bloquant: false). */
  function maillonSuivant(maillons, resultats) {
    for (const m of maillons) {
      const r = resultats[m.id];
      if (!r) return { maillon: m, index: 0 };
      if (r.t < nbQuestions(m)) return { maillon: m, index: r.t };
      if (r.ok === 0 && m.bloquant !== false) return null;
    }
    return null;
  }

  /* registre : { id: module } ; renvoie révisions dues puis nouveauté. */
  function planifierSeance(etat, date, registre) {
    const revision = P.revisionsDues(etat, date, MAX_REVISIONS).filter((x) => registre[x.m]);
    const diagFait = (id) => !!etat.diag[registre[id].parcours || registre[id].discipline];
    const diag = ordreDiagnostics(registre).find((id) => !diagFait(id));
    if (diag) return { revision, nouveaute: { type: 'diagnostic', module: diag, format: 'diagnostic' } };
    const suivant = Object.values(registre).find((m) => m.type !== 'diagnostic' && !(etat.modules[m.id] && etat.modules[m.id].termine));
    if (suivant) return { revision, nouveaute: { type: 'module', module: suivant.id, format: formatDuJour(etat) } };
    return { revision, nouveaute: null };
  }

  /* Rappel des principes : au moins 2 points et la page du cours. Obligatoire avant chaque série de questions. */
  const rappelValide = (r) => !!r && Array.isArray(r.points) && r.points.length >= 2 && !!r.pages;
  /* Rappel à montrer pour une compétence : celui du maillon (diagnostic) ou du module (cours). */
  function rappelDe(m, competence) {
    if (m.type === 'diagnostic') { const x = m.maillons.find((k) => k.id === competence); return x ? { titre: x.titre, sujet: x.id, ...x.rappel } : null; }
    return m.rappel ? { titre: m.titre, sujet: m.sujetVideo || m.id, ...m.rappel } : null;
  }
  function validerModule(m) {
    const err = [];
    ['id', 'type', 'titre', 'version', 'statut'].forEach((k) => { if (!m[k]) err.push(`champ manquant : ${k}`); });
    if (m.type === 'diagnostic') {
      if (!Array.isArray(m.maillons) || !m.maillons.length) err.push('maillons manquants');
      else m.maillons.forEach((x) => {
        if (!x.id || !x.titre || (x.generateurs || []).length < nbQuestions(x)) err.push(`maillon incomplet : ${x.id}`);
        if (!rappelValide(x.rappel)) err.push(`rappel manquant : ${x.id}`);
      });
    } else {
      if (!Array.isArray(m.explications) || m.explications.length !== 3) err.push('3 explications attendues');
      if (!Array.isArray(m.generateurs) || !m.generateurs.length) err.push('générateurs manquants');
      if (!rappelValide(m.rappel)) err.push('rappel manquant');
    }
    return err;
  }
  /* Liste à plat des générateurs d'un module (pour la révision et l'autotest). */
  function generateurs(m) {
    if (m.type === 'diagnostic') return m.maillons.flatMap((x) => x.generateurs.map((g) => ({ ...g, competence: x.id })));
    return m.generateurs;
  }

  Object.assign(P, { FORMATS, ROTATION, ORDRE_DIAGNOSTICS, ordreDiagnostics, QUESTIONS_PAR_MAILLON, nbQuestions, rappelValide, rappelDe, formatDuJour, xpReponse, xpFinSeance, maillonSuivant, planifierSeance, validerModule, generateurs });
})(globalThis);
