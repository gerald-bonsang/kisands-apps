/* Rapport pour le parent : fabrique le contenu d'un message de suivi (logique pure, sans DOM ni réseau).
   Le texte est écrit pour Gérald : direct, chiffré, sans flatterie. */
(function (G) {
  const P = (G.PPC = G.PPC || {});
  const LIGNES_MAX = 110;
  const CARACTERES_MAX = 280;
  const TITRE_MAX = 90;
  const NATURES = ['seance', 'diagnostic', 'guide'];
  const STATUTS = { ok: 'réussie seul', montre: 'montrée', passe: 'passée' };

  const coupe = (texte, max) => {
    const t = String(texte == null ? '' : texte).replace(/[\r\n]+/g, ' ').trim();
    return t.length > max ? `${t.slice(0, max - 1)}…` : t;
  };
  const pct = (a, b) => (b ? `${Math.round((100 * a) / b)} %` : 'Je ne sais pas');
  const duree = (s) => `${Math.floor(s / 60)} min ${String(s % 60).padStart(2, '0')} s`;

  /* Une ligne par exercice, puis un total par sujet. */
  function detailExercices(exercices) {
    if (!exercices.length) return [];
    const lignes = exercices.map((x, i) => `${i + 1}. ${x.comp} : ${x.ok ? 'réussi du premier coup' : 'raté au premier essai'}${!x.ok && x.code ? ` (${x.code})` : ''}`);
    const parSujet = {};
    for (const x of exercices) { const c = parSujet[x.comp] || { ok: 0, t: 0 }; parSujet[x.comp] = { ok: c.ok + (x.ok ? 1 : 0), t: c.t + 1 }; }
    const total = Object.entries(parSujet).map(([c, v]) => `${c} ${v.ok}/${v.t}`).join(' ; ');
    return [`Par sujet (premier essai) : ${total}`, 'Détail :', ...lignes];
  }

  function seance({ nature, libelle, q, ok, xp, serieMax, duree: dureeS, fin, journal }) {
    return {
      nature: nature === 'diagnostic' ? 'diagnostic' : 'seance',
      titre: `${libelle} : ${ok}/${q} au premier essai`,
      lignes: [
        `Activité : ${libelle}`,
        `Questions : ${q} ; réussies au premier essai : ${ok} (${pct(ok, q)})`,
        `Gain : ${xp} XP ; meilleure série : ${serieMax}`,
        `Durée : ${duree(dureeS)} ; ${fin ? 'séance terminée' : 'séance interrompue'}`,
        ...detailExercices(journal || []),
      ],
    };
  }

  function guide({ plan, rec, journal }) {
    const lignes = (journal || []).filter((j) => j.statut !== 'info').map((j, i) => `${i + 1}. ${j.titre} : ${STATUTS[j.statut] || j.statut}${j.codes && j.codes.length ? ` (erreurs : ${j.codes.join(', ')})` : ''}`);
    return {
      nature: 'guide',
      titre: `Guide d'équation : ${plan.type}`,
      lignes: [
        `Équation de Paul : ${plan.eq}`,
        `Type : ${plan.type}`,
        `Étapes : ${rec.n} ; réussies seul : ${rec.ok} ; montrées : ${rec.mt} ; passées : ${rec.ps}`,
        `Parcours ${rec.fin ? 'terminé' : 'abandonné'}`,
        ...(lignes.length ? ['Détail :', ...lignes] : []),
      ],
    };
  }

  /* Contenu final : borné et nettoyé. Renvoie null s'il n'y a rien d'utile à envoyer. */
  function fabriquer(entree) {
    if (!entree || !NATURES.includes(entree.nature)) return null;
    const lignes = (entree.lignes || []).slice(0, LIGNES_MAX).map((l) => coupe(l, CARACTERES_MAX)).filter(Boolean);
    const resume = (entree.resume || []).slice(0, LIGNES_MAX).map((l) => coupe(l, CARACTERES_MAX)).filter(Boolean);
    const titre = coupe(entree.titre, TITRE_MAX);
    return titre && lignes.length ? { nature: entree.nature, titre, lignes, resume } : null;
  }

  P.rapportOutils = { seance, guide, fabriquer, detailExercices, LIGNES_MAX, CARACTERES_MAX };
})(globalThis);
