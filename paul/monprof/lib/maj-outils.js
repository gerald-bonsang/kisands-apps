/* Mise à jour de l'application : décisions pures (comparer les versions, relancer, annoncer le résultat). */
(function (G) {
  const P = (G.PPC = G.PPC || {});

  /* Textes pour Paul : 15 mots maximum par phrase. */
  const TEXTES = {
    a_jour: 'Tu as la dernière version.',
    nouvelle: 'Une nouvelle version est disponible.',
    verification: 'Je vérifie la dernière version...',
    erreur: "Je n'ai pas pu vérifier. Es-tu connecté à internet ?",
    reussie: 'Mise à jour réussie. Tu as la dernière version.',
    echec: "La mise à jour n'a pas abouti. Ferme l'application en la balayant vers le haut, puis rouvre-la.",
    aide: "Toujours l'ancienne version ? Exporte ta progression dans le Bilan parent, supprime l'icône, rajoute-la depuis Safari, puis importe.",
  };

  /* locale : { build } de l'application qui tourne ; distante : contenu de version.json. */
  function decider(locale, distante) {
    if (!distante || typeof distante.build !== 'string' || !distante.build) return 'inconnue';
    return distante.build === locale.build ? 'a_jour' : 'nouvelle';
  }
  /* Après le rechargement : le build visé (mémorisé avant) doit être celui qui tourne maintenant. */
  function resultatApresMaj(vise, locale) {
    if (!vise) return null;
    return vise === locale.build ? 'reussie' : 'echec';
  }
  /* Adresse unique : le navigateur ne peut pas réutiliser une page périmée gardée en mémoire. */
  const urlMaj = (chemin, build, maintenant) => `${chemin}?maj=${encodeURIComponent(build)}&t=${maintenant}`;
  /* Les fichiers chargés plus tard (modules) portent le build : un nouveau build, une nouvelle adresse. */
  const requeteVersion = (locale) => (locale && locale.build && locale.build !== 'dev' && locale.build !== 'inconnue' ? `?v=${locale.build}` : '');
  const courte = (build) => String(build || '').slice(0, 7);
  function descriptionVersion(v) {
    return v.build === 'dev' ? `version de développement ${v.numero}` : `version ${v.numero} (${courte(v.build)}), publiée le ${v.date}`;
  }

  P.majOutils = { TEXTES, decider, resultatApresMaj, urlMaj, requeteVersion, courte, descriptionVersion };
})(globalThis);
