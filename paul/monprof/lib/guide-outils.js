/* Guide d'équation : textes de rappel, vérifications et fabrique d'étapes (logique pure, sans DOM). */
(function (G) {
  const P = (G.PPC = G.PPC || {});
  const { Frac, Poly } = P;
  const F = (n, d = 1) => new Frac(n, d);
  const aff = (f) => f.affiche();
  const tri = (v) => v.slice().sort((a, b) => a.valeur() - b.valeur());
  const uniq = (v) => tri(v).filter((x, i, a) => i === 0 || !x.eq(a[i - 1]));
  const ensTxt = (v) => P.ecrireEnsemble(uniq(v));
  const memeEns = (a, b) => a.length === b.length && a.every((x, i) => x.eq(b[i]));

  /* Principes rappelés avant chaque étape (nos propres mots, 15 mots maximum par phrase). */
  const RAPPELS = {
    ce: ['Un dénominateur ne vaut jamais 0.', 'Pose chaque dénominateur égal à 0 et résous.', 'Les valeurs trouvées sont interdites : x ≠ a.'],
    denominateur_commun: ['Le dénominateur commun est divisible par chaque dénominateur.', 'Prends le plus petit : factorise chaque dénominateur si besoin.'],
    sans_fraction: ['Multiplie chaque terme des deux membres par le dénominateur commun.', 'Les fractions disparaissent : simplifie chaque terme.'],
    developper: ['Distribue : a(b + c) = ab + ac.', 'Attention aux signes devant une parenthèse.', "Ne déplace aucun terme pour l'instant."],
    regrouper: ['Un terme qui change de côté change de signe.', 'Les termes en x à gauche, les nombres à droite.'],
    isoler: ['Pour isoler x, divise les deux membres par son coefficient.', 'Écris le résultat sous forme de fraction simplifiée.'],
    ramener: ['Passe tous les termes du même côté pour obtenir … = 0.', 'Un terme qui change de côté change de signe.', 'Tu peux simplifier pour avoir de petits nombres entiers.'],
    technique: ['Facteur commun : ax² + bx = x(ax + b).', 'a² − b² = (a − b)(a + b). a² ± 2ab + b² = (a ± b)².',
      'Trinôme x² + bx + c : cherche deux nombres de somme b et de produit c.', 'Sinon : discriminant Δ = b² − 4ac.'],
    factoriser: ["Factoriser, c'est écrire un produit de facteurs.", 'Vérifie en développant ton produit.'],
    produit_nul: ['Un produit est nul si un facteur est nul.', 'Résous chaque facteur égal à 0.'],
    delta: ['Δ = b² − 4ac, pour ax² + bx + c = 0.', 'Δ > 0 : deux solutions. Δ = 0 : une solution. Δ < 0 : aucune.'],
    solutions_delta: ['x = (−b ± √Δ) / 2a.', 'On divise par 2a, pas par a.'],
    nombre_solutions: ['Δ < 0 : aucune solution réelle.', 'Un carré est toujours positif ou nul.'],
    racine: ['Une racine entière divise le terme constant.', 'Teste P(r) : une racine donne 0.'],
    horner: ['Grille de Horner : recopie le premier coefficient.', 'Case suivante = coefficient + r × case précédente du résultat.', 'Le dernier nombre est le reste : il vaut 0.'],
    assembler: ['Les solutions de P(x) = 0 sont r et celles du quotient.'],
    rejet: ['Compare chaque solution aux CE.', 'Une solution interdite est rejetée.', "S'il ne reste rien, S = ∅."],
  };

  /* Fabrique d'étape : tous les champs que l'écran utilise. */
  function etape(o) {
    return {
      id: o.id, titre: o.titre, etat: o.etat, rappel: o.rappel || RAPPELS[o.id] || [], conseil: o.conseil, consigne: o.consigne, saisie: o.saisie,
      reponseCanon: o.canon, reponseAffichee: o.affiche === undefined ? o.canon : o.affiche, verifie: o.verifie,
      indice(code) { return (o.indices && o.indices[code]) || (P.CODES[code] ? P.CODES[code][1] : P.CODES.autre[1]); },
      explication: o.explication, etatApres: o.apres,
    };
  }
  const info = (o) => etape({ ...o, saisie: { type: 'info' }, canon: '', affiche: o.affiche || '', verifie: () => ({ ok: true }) });
  const illisible = (detail) => ({ ok: false, code: 'illisible', detail });

  /* Lit une équation tapée ; renvoie les deux membres en polynômes si possible. */
  function lireMembres(rep) {
    let e;
    try { e = P.lireEquation(rep); } catch (err) { if (err instanceof P.ErreurLecture) return { err: err.message }; throw err; }
    const fractions = e.g.rf.d.deg() > 0 || e.d.rf.d.deg() > 0;
    return { e, fractions, A: e.g.rf.n, B: e.d.rf.n, dev: P.estDeveloppe(e.g.ast) && P.estDeveloppe(e.d.ast) };
  }
  function verifEnsemble(rep, attendu, codes) {
    const l = P.lireEnsemble(rep);
    if (!l) return illisible('Écris des nombres, par exemple S = {2 ; 3}.');
    const att = { vide: !attendu.length, vals: uniq(attendu) };
    if (P.ensembleEgal(l, att)) return { ok: true };
    return { ok: false, code: (codes && codes(l, att)) || 'autre' };
  }
  const neg = (vals) => vals.map((v) => v.neg());
  /* Valeur numérique tapée, avec « x = » facultatif. */
  function valeur(rep) {
    const r = P.Frac.lire(String(rep).replace(/^\s*x\s*=\s*/i, ''));
    return r ? r.frac : null;
  }
  const factorise = (n) => (n === 1 ? '' : String(n));
  /* Facteur (qx − p) pour la racine p/q, à coefficients entiers. */
  const lin = (r) => new Poly([F(-r.n), F(r.d)]);
  /* Écriture en produit d'un polynôme entièrement factorisable sur Q. */
  function produitTxt(p, fa) {
    let reste = p; const parts = [];
    for (const { r, m } of fa.racines) {
      const f = r.estZero() ? Poly.de(0, 1) : lin(r);
      const t = r.estZero() ? 'x' : `(${P.fmtPoly(f)})`;
      parts.push(m > 1 ? `${t}${P.exposant(m)}` : t);
      reste = reste.divmod(f.pow(m)).q;
    }
    const k = reste.coef(0);
    return (k.eq(F(1)) ? '' : k.eq(F(-1)) ? '−' : aff(k)) + parts.join('');
  }

  /* Liste d'entiers tapée : 1, -5, 6 (virgules, points-virgules ou espaces). */
  function lireEntiers(rep) {
    const t = String(rep == null ? '' : rep).replace(/[()[\]{}]/g, ' ').split(/[;,\s]+/).filter(Boolean);
    if (!t.length) return null;
    const v = [];
    for (const x of t) { const f = Frac.lire(x); if (!f || !f.frac.estEntier()) return null; v.push(f.frac.n); }
    return v;
  }
  /* Grille de Horner sur des coefficients du plus grand au plus petit degré. */
  function horner(cs, r) {
    const b = [cs[0]];
    for (let k = 1; k < cs.length; k++) b.push(cs[k] + r * b[k - 1]);
    return { quotient: b.slice(0, -1), reste: b[b.length - 1], grille: b };
  }

  Object.assign(P, { guideOutils: { lireEntiers, horner, F, aff, tri, uniq, ensTxt, memeEns, RAPPELS, etape, info, illisible, lireMembres, verifEnsemble, neg, valeur, factorise, lin, produitTxt } });
})(globalThis);
