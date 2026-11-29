/* Lecture de la photo : préparation de la demande et contrôle de la réponse (logique pure, sans DOM ni réseau). */
(function (G) {
  const P = (G.PPC = G.PPC || {});
  const LONGUEUR_MAX = 120;
  const REFUS = /^(illisible|aucune?|rien|inconnu)\b/i;

  /* Extrait d'une image en data URL : renvoie le base64 seul, ou null si ce n'est pas un JPEG. */
  function base64Jpeg(dataUrl) {
    const m = /^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/.exec(String(dataUrl || ''));
    return m ? m[1] : null;
  }

  /* Nettoie le texte rendu par l'IA : une seule ligne, sans décor, avec nos signes. */
  function nettoyer(brut) {
    if (typeof brut !== 'string') return null;
    const lignes = brut.replace(/```[a-z]*/gi, '').split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    if (!lignes.length || REFUS.test(lignes[0])) return null;
    const t = lignes[0].replace(/^(équation|equation)\s*:\s*/i, '').replace(/[`$]/g, '').replace(/[\u2212\u2013]/g, '-').replace(/[×·]/g, '*').replace(/\s+/g, ' ').trim();
    return t && t.length <= LONGUEUR_MAX ? t : null;
  }

  /* Vérifie que le guide sait lire la proposition. Renvoie { texte } ou { refus: message pour Paul }. */
  function controler(brut) {
    const t = nettoyer(brut);
    if (!t) return { refus: "Je n'ai pas réussi à lire ton équation. Tape-la avec le clavier." };
    try { P.lireEquation(t); } catch (err) {
      if (err instanceof P.ErreurLecture) return { refus: "J'ai lu quelque chose, mais je ne suis pas sûr. Corrige-le avec le clavier." };
      throw err;
    }
    return { texte: t };
  }

  P.lectureOutils = { base64Jpeg, nettoyer, controler, LONGUEUR_MAX };
})(globalThis);
