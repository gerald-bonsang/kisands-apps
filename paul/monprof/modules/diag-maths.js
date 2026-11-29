/* Diagnostic maths : fractions jusqu'aux équations fractionnaires avec rejet de solution. */
(function (G) {
  const P = G.PPC;
  const { exo, Frac, fmtSig } = P;
  const F = (n, d = 1) => new Frac(n, d);
  const PG = 'Cours de maths absent : conventions FWB';
  const sgn = (v) => (v < 0 ? '\u2212' : '+');
  const sig = (v) => `${sgn(v)} ${Math.abs(v)}`;
  const facteur = (v) => (v > 0 ? `x \u2212 ${v}` : `x + ${-v}`);
  const aff = (n) => String(n).replace('-', '\u2212');

  /* ---------- rappels affichés avant chaque série ---------- */
  const RAPPELS = {
    fractions: { points: ["Pour additionner ou soustraire, mets les fractions sur le même dénominateur.",
      "Diviser par une fraction, c'est multiplier par son inverse.", "Simplifie à la fin : divise en haut et en bas par le même nombre."], pages: PG },
    equations_1er: { points: ["Une équation reste vraie si tu fais la même chose des deux côtés.",
      "Un terme qui change de côté change de signe.", "Regroupe les x d'un côté et les nombres de l'autre. Divise ensuite par le coefficient de x."], pages: PG },
    factorisation: { points: ["Factoriser, c'est écrire une somme sous forme de produit.",
      "Mise en évidence : sors le facteur commun à tous les termes.", "a² − b² = (a − b)(a + b). a² + 2ab + b² = (a + b)². a² − 2ab + b² = (a − b)².",
      "Vérifie toujours en développant ton résultat."], pages: PG },
    produit_nul: { points: ["Un produit est nul si au moins un facteur est nul.",
      "Résous chaque facteur égal à 0, séparément.", "Écris S = {…} avec toutes les solutions."], pages: PG },
    conditions_existence: { points: ["Un dénominateur ne vaut jamais 0.",
      "Pose chaque dénominateur égal à 0 et résous : ces valeurs sont interdites.", "On écrit les CE ainsi : x ≠ a."], pages: PG },
    equations_fractionnaires: { points: ["Commence par écrire les CE : x ≠ a.",
      "Multiplie par le dénominateur ou fais le produit en croix, puis résous.", "Compare chaque solution aux CE. Une solution interdite est rejetée.",
      "S'il ne reste rien, S = ∅."], pages: PG },
  };

  /* ---------- 1. fractions ---------- */
  const DEN = [2, 3, 4, 5, 6, 8, 9, 10, 12];
  function genFracA(rng) {
    let b, d; do { b = rng.pick(DEN); d = rng.pick(DEN); } while (b === d);
    const a = rng.int(1, b - 1); const c = rng.int(1, d - 1); const plus = rng.bool();
    const s = plus ? 1 : -1; const x = F(a, b); const y = F(c, d);
    const bonne = plus ? x.add(y) : x.sub(y); const ppcm = (b * d) / P.pgcd(b, d);
    const autre = plus ? x.sub(y) : x.add(y);
    return exo.fraction({
      tip: 'Mets les deux fractions sur le même dénominateur, puis calcule avec les numérateurs.', enonce: `Calcule ${a}/${b} ${plus ? '+' : '\u2212'} ${c}/${d}. Donne la fraction simplifiée.`,
      bonne: bonne.toString(), affiche: bonne.affiche(),
      erreurs: [
        { code: 'fractions_terme_a_terme', saisie: F(a + s * c, b + d).toString() },
        { code: 'denominateur_commun_mal_gere', saisie: F(a + s * c, ppcm).toString() },
        { code: 'signe_ignore', saisie: autre.toString() },
      ],
      corrige: [`Dénominateur commun : ${ppcm}.`, `${a}/${b} = ${(a * ppcm) / b}/${ppcm} et ${c}/${d} = ${(c * ppcm) / d}/${ppcm}.`,
        `Résultat : ${bonne.affiche()}.`], pages: [PG], meta: { x: x.toString(), y: y.toString() },
    });
  }
  function genFracB(rng) {
    let b, d, a, c;
    do { b = rng.pick(DEN); d = rng.pick(DEN); a = rng.int(1, 9); c = rng.int(1, 9); } while (F(a, b).eq(F(c, d)) || F(a + c, b + d).eq(F(a * d, b * c)));
    const x = F(a, b); const y = F(c, d); const bonne = x.div(y);
    return exo.fraction({
      tip: 'Diviser par une fraction, c\'est multiplier par son inverse.', enonce: `Calcule ${a}/${b} \u00f7 ${c}/${d}. Donne la fraction simplifiée.`,
      bonne: bonne.toString(), affiche: bonne.affiche(),
      erreurs: [
        { code: 'division_non_inversee', saisie: x.mul(y).toString() },
        { code: 'inversion_mauvaise_fraction', saisie: F(b, a).mul(y).toString() },
        { code: 'fractions_terme_a_terme', saisie: F(a + c, b + d).toString() },
      ],
      corrige: [`Diviser par ${c}/${d}, c'est multiplier par ${d}/${c}.`, `${a}/${b} × ${d}/${c} = ${(a * d)}/${(b * c)}.`, `Simplifié : ${bonne.affiche()}.`],
      pages: [PG], meta: {},
    });
  }

  /* ---------- 2. équations du premier degré ---------- */
  function genEqA(rng) {
    const a = rng.int(2, 9); let x = 0; while (x === 0) x = rng.int(-6, 9);
    let b = 0; while (b === 0) b = rng.int(-9, 9);
    const c = a * x + b;
    const err = [{ code: 'signe_non_change', saisie: F(c + b, a).toString() }, { code: 'terme_oublie', saisie: F(c, a).toString() }];
    if (c - b !== 0) err.splice(1, 0, { code: 'division_inversee', saisie: F(a, c - b).toString() });
    return exo.fraction({
      tip: 'Retire d\'abord le terme constant des deux côtés, puis divise par le coefficient de x.', enonce: `Résous ${a}x ${sig(b)} = ${aff(c)}.`, bonne: String(x), affiche: `x = ${aff(x)}`, erreurs: err,
      corrige: [`On retire ${aff(b)} de chaque côté : ${a}x = ${aff(c - b)}.`, `On divise par ${a} : x = ${aff(x)}.`], pages: [PG], meta: { a, b, c },
    });
  }
  function genEqB(rng) {
    let a, c, b, d;
    do { a = rng.int(2, 7); c = rng.int(1, 6); b = rng.int(-9, 9); d = rng.int(-9, 9); } while (a === c || b === 0 || d === 0 || b === d);
    const bonne = F(d - b, a - c);
    const err = [{ code: 'signe_non_change', saisie: F(d + b, a - c).toString() }, { code: 'x_mal_regroupes', saisie: F(d - b, a + c).toString() }, { code: 'coefficient_oublie', saisie: F(d - b, a).toString() }];
    if (d - b !== 0) err.push({ code: 'division_inversee', saisie: F(a - c, d - b).toString() });
    return exo.fraction({
      tip: 'Regroupe les x d\'un côté et les nombres de l\'autre. Un terme qui change de côté change de signe.', enonce: `Résous ${a}x ${sig(b)} = ${c}x ${sig(d)}.`, bonne: bonne.toString(), affiche: `x = ${bonne.affiche()}`, erreurs: err,
      corrige: [`On regroupe les x à gauche : ${a - c}x = ${aff(d - b)}.`, `On divise par ${a - c} : x = ${bonne.affiche()}.`], pages: [PG], meta: { a, b, c, d },
    });
  }

  /* ---------- 3. factorisation (choix, options vérifiées par développement) ---------- */
  const mon = (c, p) => { if (!c) return ''; const k = Math.abs(c) === 1 && p > 0 ? '' : String(Math.abs(c)); return `${k}${p === 0 ? (k === '' ? '1' : '') : p === 1 ? 'x' : 'x²'}`; };
  const poly = (a2, a1, a0) => { const t = [[a2, 2], [a1, 1], [a0, 0]].filter(([c]) => c); return t.map(([c, p], i) => `${i === 0 ? (c < 0 ? '\u2212' : '') : (c < 0 ? ' \u2212 ' : ' + ')}${mon(c, p)}`).join(''); };
  const bin = (a, b) => `${a === 1 ? '' : a}x ${sgn(b)} ${Math.abs(b)}`;
  const mul = (p, q) => [p[0] * q[0], p[0] * q[1] + p[1] * q[0], p[1] * q[1]];
  function choix(rng, enonce, bonne, fausses, cible, corrige, tip) {
    const opts = rng.shuffle([{ ...bonne, code: null }, ...fausses]).map((o, i) => ({ ...o, id: 'abcd'[i] }));
    return exo.choix({
      enonce, tip, bonne: opts.find((o) => !o.code).id, affiche: opts.find((o) => !o.code).texte, saisie: { options: opts.map((o) => ({ id: o.id, texte: o.texte })) },
      erreurs: opts.filter((o) => o.code).map((o) => ({ code: o.code, saisie: o.id })), corrige, pages: [PG],
      meta: { cible, options: opts.map((o) => ({ id: o.id, poly: o.poly, correct: !o.code })) },
    });
  }
  function genFactoA(rng) {
    const g = rng.int(2, 5); const p = rng.int(1, 4); const q = rng.pick([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5]);
    const A = g * p; const B = g * q;
    const bonne = { texte: `${g}x(${bin(p, q)})`, poly: [A, B, 0] };
    const fausses = [
      { code: 'terme_non_divise', texte: `${g}x(${bin(p, B)})`, poly: [A, g * B, 0] },
      { code: 'signe_perdu', texte: `${g}x(${bin(p, -q)})`, poly: [A, -B, 0] },
      { code: 'facteur_x_perdu', texte: `${g}(${bin(p, q)})`, poly: [0, A, B] },
    ];
    return choix(rng, `Factorise ${poly(A, B, 0)}.`, bonne, fausses, [A, B, 0],
      [`Facteur commun : ${g}x.`, `On divise chaque terme par ${g}x.`, `${poly(A, B, 0)} = ${bonne.texte}.`], 'Cherche le plus grand facteur commun, nombre et x. Vérifie en développant.');
  }
  function genFactoB(rng) {
    const a = rng.int(2, 9);
    if (rng.bool()) {
      const bonne = { texte: `(x \u2212 ${a})(x + ${a})`, poly: mul([1, -a], [1, a]) };
      const fausses = [
        { code: 'difference_carres_confondue', texte: `(x \u2212 ${a})²`, poly: mul([1, -a], [1, -a]) },
        { code: 'racine_carree_oubliee', texte: `(x \u2212 ${a * a})(x + ${a * a})`, poly: mul([1, -a * a], [1, a * a]) },
        { code: 'produit_remarquable_confondu', texte: `(x + ${a})²`, poly: mul([1, a], [1, a]) },
      ];
      return choix(rng, `Factorise x² \u2212 ${a * a}.`, bonne, fausses, [1, 0, -a * a], [`${a * a} est le carré de ${a}.`, `a² \u2212 b² = (a \u2212 b)(a + b).`, `Donc x² \u2212 ${a * a} = ${bonne.texte}.`], 'Repère a² \u2212 b². Il se factorise en (a \u2212 b)(a + b). Vérifie en développant.');
    }
    const s = rng.pick([1, -1]); const ch = s > 0 ? '+' : '\u2212';
    const bonne = { texte: `(x ${ch} ${a})²`, poly: mul([1, s * a], [1, s * a]) };
    const fausses = [
      { code: 'produit_remarquable_confondu', texte: `(x \u2212 ${a})(x + ${a})`, poly: mul([1, -a], [1, a]) },
      { code: 'double_produit_confondu', texte: `(x ${ch} ${2 * a})²`, poly: mul([1, s * 2 * a], [1, s * 2 * a]) },
      { code: 'racine_carree_oubliee', texte: `(x ${ch} ${a * a})²`, poly: mul([1, s * a * a], [1, s * a * a]) },
    ];
    return choix(rng, `Factorise ${poly(1, s * 2 * a, a * a)}.`, bonne, fausses, [1, s * 2 * a, a * a],
      [`Le double produit vaut 2 × x × ${a}.`, `a² ${ch} 2ab + b² = (a ${ch} b)².`, `Donc ${bonne.texte}.`], 'Repère a² ± 2ab + b². Il se factorise en un carré. Vérifie en développant.');
  }

  /* ---------- 4. produit nul ---------- */
  const S = (vals) => P.ecrireEnsemble(vals);
  function genNulA(rng) {
    let p, q; do { p = rng.int(-7, 7); q = rng.int(-7, 7); } while (!p || !q || p === q);
    const bonne = [F(-p), F(-q)];
    return exo.ensemble({
      tip: 'Un produit est nul si un facteur est nul. Résous chaque facteur.', enonce: `Résous (${facteur(-p)})(${facteur(-q)}) = 0.`, bonne: S(bonne), affiche: S(bonne),
      erreurs: [{ code: 'signe_racine_inverse', saisie: S([F(p), F(q)]) }, { code: 'une_seule_solution', saisie: S([F(-p)]) }, { code: 'facteurs_additionnes', saisie: S([F(-(p + q), 2)]) }],
      corrige: ['Un produit est nul si un facteur est nul.', `${facteur(-p)} = 0 donne x = ${aff(-p)}.`, `${facteur(-q)} = 0 donne x = ${aff(-q)}.`], pages: [PG], meta: {},
    });
  }
  function genNulB(rng) {
    let a, b, c, d;
    do { a = rng.int(2, 4); c = rng.int(1, 3); b = rng.int(-9, 9); d = rng.int(-9, 9); } while (!b || !d || F(-b, a).eq(F(-d, c)));
    const bonne = [F(-b, a), F(-d, c)];
    return exo.ensemble({
      tip: 'Un produit est nul si un facteur est nul. Résous chaque facteur.', enonce: `Résous (${bin(a, b)})(${bin(c, d)}) = 0.`, bonne: S(bonne), affiche: S(bonne),
      erreurs: [{ code: 'signe_racine_inverse', saisie: S([F(b, a), F(d, c)]) }, { code: 'coefficient_oublie', saisie: S([F(-b), F(-d)]) }, { code: 'une_seule_solution', saisie: S([F(-b, a)]) }],
      corrige: ['Un produit est nul si un facteur est nul.', `${bin(a, b)} = 0 donne x = ${bonne[0].affiche()}.`, `${bin(c, d)} = 0 donne x = ${bonne[1].affiche()}.`], pages: [PG], meta: {},
    });
  }

  /* ---------- 5. conditions d'existence ---------- */
  const ceTexte = (vals) => vals.map((v) => `x \u2260 ${v.affiche()}`).join(' et ');
  function genCEA(rng) {
    const k = rng.int(2, 9); let a = 0; while (!a) a = rng.int(-9, 9);
    const v = F(-a); const bonne = [v];
    return exo.ensemble({
      tip: 'Pose le dénominateur égal à 0 et résous : cette valeur est interdite.', enonce: `Donne les CE de ${k}/(${facteur(-a)}).`, bonne: ceTexte(bonne), affiche: ceTexte(bonne),
      erreurs: [{ code: 'CE_signe_inverse', saisie: ceTexte([F(a)]) }, { code: 'CE_oubliee', saisie: 'aucune' },
        { code: 'denominateur_non_resolu', saisie: ceTexte([F(k)]), indice: 'Seul le dénominateur compte. Pose-le égal à 0.' }],
      corrige: [`Le dénominateur ne peut pas valoir 0 : ${facteur(-a)} = 0.`, `Donc x = ${aff(-a)} est interdit. CE : x \u2260 ${v.affiche()}.`], pages: [PG], meta: { ce: [v.toString()] },
    });
  }
  function genCEB(rng) {
    if (rng.bool()) {
      const a = rng.int(2, 4); let b = 0; while (!b) b = rng.int(-9, 9);
      const v = F(-b, a);
      return exo.ensemble({
        tip: 'Pose le dénominateur égal à 0 et résous. Pense à diviser par le coefficient de x.', enonce: `Donne les CE de 5/(${bin(a, b)}).`, bonne: ceTexte([v]), affiche: ceTexte([v]),
        erreurs: [{ code: 'CE_signe_inverse', saisie: ceTexte([F(b, a)]) }, { code: 'denominateur_non_resolu', saisie: ceTexte([F(-b)]), indice: `Après ${aff(-b)}, divise encore par ${a}.` }, { code: 'CE_oubliee', saisie: 'aucune' }],
        corrige: [`${bin(a, b)} = 0 donne ${a}x = ${aff(-b)}.`, `Donc x = ${v.affiche()} est interdit. CE : x \u2260 ${v.affiche()}.`], pages: [PG], meta: { ce: [v.toString()] },
      });
    }
    let p, q; do { p = rng.int(-6, 6); q = rng.int(-6, 6); } while (!p || !q || p === q);
    const bonne = [F(-p), F(-q)].sort((x, y) => x.valeur() - y.valeur());
    return exo.ensemble({
      tip: 'Chaque dénominateur donne sa propre valeur interdite.', enonce: `Donne les CE de 1/(${facteur(-p)}) + 3/(${facteur(-q)}).`, bonne: ceTexte(bonne), affiche: ceTexte(bonne),
      erreurs: [{ code: 'une_seule_CE', saisie: ceTexte([F(-p)]) }, { code: 'CE_signe_inverse', saisie: ceTexte([F(p), F(q)]) }, { code: 'CE_oubliee', saisie: 'aucune' }],
      corrige: [`${facteur(-p)} = 0 donne x = ${aff(-p)}.`, `${facteur(-q)} = 0 donne x = ${aff(-q)}.`, `CE : ${ceTexte(bonne)}.`], pages: [PG], meta: { ce: bonne.map(String) },
    });
  }

  /* ---------- 6. équations fractionnaires avec rejet ---------- */
  const rejette = (cands, ce) => cands.filter((c) => !ce.some((e) => e.eq(c)));
  function exoFrac(enonce, ce, cands, erreurs, corrige) {
    const sol = rejette(cands, ce);
    return exo.ensemble({ enonce, tip: ce.length > 1 ? 'Écris les CE, fais le produit en croix, puis compare ta solution aux CE.' : 'Écris les CE, simplifie, puis compare ta solution aux CE.', bonne: S(sol), affiche: S(sol), erreurs, corrige, pages: [PG],
      meta: { ce: ce.map(String), candidats: cands.map(String), solution: sol.map(String) } });
  }
  function genFracEqA(rng) {
    let v = 0; while (!v) v = rng.int(-8, 8);
    const trap = rng.bool(); let c = v; if (!trap) { do { c = rng.int(-9, 9); } while (c === v); }
    const cands = [F(c)];
    const err = trap
      ? [{ code: 'solution_non_rejetee', saisie: S([F(v)]) }, { code: 'signe_non_change', saisie: S([F(-v)]) }]
      : [{ code: 'rejet_abusif', saisie: 'S = ∅' }, { code: 'signe_non_change', saisie: S([F(-c)]) }];
    const corr = [`CE : x \u2260 ${v}.`.replace('-', '\u2212'), `On multiplie par ${facteur(v)} : x = ${aff(c)}.`,
      trap ? `${aff(c)} est interdit par les CE. S = ∅.` : `${aff(c)} respecte les CE. S = {${aff(c)}}.`];
    return exoFrac(`Résous x/(${facteur(v)}) = ${aff(c)}/(${facteur(v)}).`, [F(v)], cands, err, corr);
  }
  function genFracEqB(rng) {
    if (rng.bool()) {
      let a = 0; while (!a) a = rng.int(-6, 6);
      const b = rng.int(1, 6); const trap = rng.bool(); let c = a + b; if (!trap) { do { c = rng.int(-6, 9); } while (c === a + b); }
      const x = c - b;
      const err = x === a
        ? [{ code: 'solution_non_rejetee', saisie: S([F(a)]) }, { code: 'signe_non_change', saisie: S([F(-c - b)]) }]
        : [{ code: 'rejet_abusif', saisie: 'S = ∅' }, { code: 'signe_non_change', saisie: S([F(c + b)]) }];
      return exoFrac(`Résous (x + ${b})/(${facteur(a)}) = ${aff(c)}/(${facteur(a)}).`, [F(a)], [F(x)], err,
        [`CE : x \u2260 ${aff(a)}.`, `On simplifie : x + ${b} = ${aff(c)}, donc x = ${aff(x)}.`, x === a ? 'Cette valeur est interdite. S = ∅.' : `Elle respecte les CE. S = {${aff(x)}}.`]);
    }
    let k, m, a, b2;
    do { k = rng.int(1, 6); m = rng.int(1, 6); a = rng.int(-5, 5); b2 = rng.int(-5, 5); } while (k === m || !a || !b2 || a === b2);
    const x = F(k * b2 - m * a, k - m);
    const err = [{ code: 'produit_en_croix_mal_fait', saisie: S([F(k * a - m * b2, k - m)]) }, { code: 'signe_non_change', saisie: S([F(k * b2 + m * a, k - m)]) },
      { code: 'x_mal_regroupes', saisie: S([F(k * b2 - m * a, k + m)]) }, { code: 'rejet_abusif', saisie: 'S = ∅' }];
    return exoFrac(`Résous ${k}/(${facteur(a)}) = ${m}/(${facteur(b2)}).`, [F(a), F(b2)], [x], err,
      [`CE : x \u2260 ${aff(a)} et x \u2260 ${aff(b2)}.`, `Produit en croix : ${k}(${facteur(b2)}) = ${m}(${facteur(a)}).`, `On trouve x = ${x.affiche()}. S = {${x.affiche()}}.`]);
  }

  G.registerModule({
    id: 'diag-maths', type: 'diagnostic', discipline: 'maths', titre: 'Diagnostic maths', version: 1, statut: 'a_aligner',
    description: 'Je cherche où ça coince, des fractions aux équations avec CE.',
    sources: [PG],
    maillons: [
      { id: 'fractions', titre: 'Fractions numériques', rappel: RAPPELS.fractions, generateurs: [{ id: 'frac_a', genere: genFracA }, { id: 'frac_b', genere: genFracB }] },
      { id: 'equations_1er', titre: 'Équations du premier degré', rappel: RAPPELS.equations_1er, generateurs: [{ id: 'eq1_a', genere: genEqA }, { id: 'eq1_b', genere: genEqB }] },
      { id: 'factorisation', titre: 'Factorisation', rappel: RAPPELS.factorisation, generateurs: [{ id: 'facto_a', genere: genFactoA }, { id: 'facto_b', genere: genFactoB }] },
      { id: 'produit_nul', titre: 'Produit nul', rappel: RAPPELS.produit_nul, generateurs: [{ id: 'nul_a', genere: genNulA }, { id: 'nul_b', genere: genNulB }] },
      { id: 'conditions_existence', titre: "Conditions d'existence", rappel: RAPPELS.conditions_existence, generateurs: [{ id: 'ce_a', genere: genCEA }, { id: 'ce_b', genere: genCEB }] },
      { id: 'equations_fractionnaires', titre: 'Équations fractionnaires avec rejet', rappel: RAPPELS.equations_fractionnaires, generateurs: [{ id: 'fraceq_a', genere: genFracEqA }, { id: 'fraceq_b', genere: genFracEqB }] },
    ],
  });
})(globalThis);
