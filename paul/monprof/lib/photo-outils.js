/* Photo d'équation : mesures pures (réduction de l'image, cadre choisi par l'élève). Aucune photo ne quitte le téléphone. */
(function (G) {
  const P = (G.PPC = G.PPC || {});
  const borne = (v, min, max) => Math.min(max, Math.max(min, v));

  /* Une photo de téléphone est énorme : on la réduit pour que l'écran reste fluide. */
  function dimensionsReduites(largeur, hauteur, max) {
    const k = Math.min(1, max / Math.max(largeur, hauteur));
    return { l: Math.max(1, Math.round(largeur * k)), h: Math.max(1, Math.round(hauteur * k)) };
  }
  /* Rectangle entre deux points (dans n'importe quel sens), limité aux bords de la photo. */
  function cadre(p1, p2, limiteL, limiteH) {
    const x1 = borne(Math.min(p1.x, p2.x), 0, limiteL); const x2 = borne(Math.max(p1.x, p2.x), 0, limiteL);
    const y1 = borne(Math.min(p1.y, p2.y), 0, limiteH); const y2 = borne(Math.max(p1.y, p2.y), 0, limiteH);
    return { x: Math.round(x1), y: Math.round(y1), l: Math.round(x2 - x1), h: Math.round(y2 - y1) };
  }
  /* Un cadre trop petit est un doigt posé par erreur, pas une équation. */
  const cadreValide = (c, min = 24) => !!c && c.l >= min && c.h >= min;
  const toutLeCadre = (largeur, hauteur) => ({ x: 0, y: 0, l: largeur, h: hauteur });
  /* Position du doigt sur l'image réelle, même quand l'image est affichée agrandie ou réduite. */
  function pointImage(evenement, rect, imageL, imageH) {
    return { x: ((evenement.clientX - rect.left) * imageL) / rect.width, y: ((evenement.clientY - rect.top) * imageH) / rect.height };
  }
  /* Taille du morceau découpé, plafonnée pour garder une image légère à l'écran. */
  function tailleExtrait(c, max) {
    const k = Math.min(1, max / Math.max(c.l, c.h));
    return { l: Math.max(1, Math.round(c.l * k)), h: Math.max(1, Math.round(c.h * k)) };
  }

  P.photoOutils = { dimensionsReduites, cadre, cadreValide, toutLeCadre, pointImage, tailleExtrait };
})(globalThis);
