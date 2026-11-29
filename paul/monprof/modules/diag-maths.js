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


  /* ---------- 7. second degré avec conditions d'existence (cours absent : conventions FWB) ---------- */
  const RAPPEL_SECOND = { points: ["Une équation du second degré s'écrit ax² + bx + c = 0.",
    "On la résout en factorisant, ou avec Δ = b² − 4ac : x = (−b ± √Δ) / 2a.",
    "Avec une fraction : écris d'abord les CE. Multiplie par le dénominateur, puis ramène tout d'un côté.",
    "Un quotient vaut 0 quand son numérateur vaut 0.",
    "Compare chaque solution aux CE : une solution interdite est rejetée."], pages: PG };
  /* Racines de x² + Bx + C quand elles sont rationnelles (Δ carré parfait), sinon null. */
  function racines(B, C) {
    const D = B * B - 4 * C; const r = Math.round(Math.sqrt(D));
    return D >= 0 && r * r === D ? [F(-B + r, 2), F(-B - r, 2)] : null;
  }
  const ensembleTrie = (vals) => vals.slice().sort((x, y) => x.valeur() - y.valeur());
  function racinesDistinctes(rng) {
    let r1, r2; do { r1 = rng.int(-6, 7); r2 = rng.int(-6, 7); } while (!r1 || !r2 || r1 === r2);
    return [r1, r2];
  }
  function exoSecond(rng, avecM) {
    const [r1, r2] = racinesDistinctes(rng); const piege = rng.bool(0.6);
    const interdit = piege ? rng.pick([r1, r2]) : (() => { let a = 0; while (!a || a === r1 || a === r2) a = rng.int(-6, 6); return a; })();
    let m = 0; if (avecM) { while (!m) m = rng.int(-5, 5); }
    const b = m - r1 - r2; const c = r1 * r2 - m * interdit;       /* numérateur x² + bx + c */
    const B = b - m; const C = c + m * interdit;                    /* après multiplication : x² + Bx + C = 0 */
    const cands = ensembleTrie([F(r1), F(r2)]); const ce = [F(interdit)]; const sol = rejette(cands, ce);
    const autre = piege ? (interdit === r1 ? r2 : r1) : null; const D = B * B - 4 * C;
    const faux = racines(b + m, c - m * interdit);                  /* signe oublié en passant m(x - a) de l'autre côté */
    const err = [
      { code: 'signe_racine_inverse', saisie: S(ensembleTrie(sol.map((v) => v.neg()))) },
      { code: 'denominateur_2a_oublie', saisie: S(ensembleTrie(sol.map((v) => v.mul(F(2))))) },
      piege ? { code: 'solution_non_rejetee', saisie: S(cands) } : { code: 'une_seule_solution', saisie: S([cands[0]]) },
      piege ? { code: 'rejet_mauvaise_racine', saisie: S([F(interdit)]) } : { code: 'rejet_abusif', saisie: 'S = ∅' },
    ];
    if (faux && avecM) err.push({ code: 'signe_non_change', saisie: S(ensembleTrie(faux)) });
    const num = poly(1, b, c);
    const corrige = avecM
      ? [`CE : x ≠ ${aff(interdit)}.`, `On multiplie par (${facteur(interdit)}) : ${num} = ${aff(m)}(${facteur(interdit)}).`,
        `On ramène à 0 : ${poly(1, B, C)} = 0.`, `Δ = b² − 4ac = ${D}, donc √Δ = ${Math.round(Math.sqrt(D))}.`,
        `Solutions : ${cands.map((v) => v.affiche()).join(' et ')}.`, piege ? `${aff(interdit)} est interdit. ${ecrireS(sol)}.` : `Aucune n'est interdite. ${ecrireS(sol)}.`]
      : [`CE : x ≠ ${aff(interdit)}.`, `Le quotient est nul si le numérateur est nul : ${num} = 0.`,
        `On factorise : (${facteur(r1)})(${facteur(r2)}) = 0.`, `Solutions : ${cands.map((v) => v.affiche()).join(' et ')}.`,
        piege ? `${aff(interdit)} est interdit. ${ecrireS(sol)}.` : `Aucune n'est interdite. ${ecrireS(sol)}.`];
    return exo.ensemble({
      enonce: avecM ? `Résous (${num})/(${facteur(interdit)}) = ${aff(m)}.` : `Résous (${num})/(${facteur(interdit)}) = 0.`,
      tip: avecM ? 'Écris les CE. Multiplie par le dénominateur, ramène à 0, puis factorise ou utilise Δ = b² − 4ac.' : 'Écris les CE. Le quotient est nul si le numérateur est nul : factorise-le.',
      bonne: S(sol), affiche: S(sol), erreurs: err, corrige, pages: [PG],
      meta: { ce: ce.map(String), candidats: cands.map(String), solution: sol.map(String), quad: { b, c, m, a: interdit, racines: [r1, r2] } },
    });
  }
  const ecrireS = (vals) => P.ecrireEnsemble(vals);
  const genSecA = (rng) => exoSecond(rng, false);
  const genSecB = (rng) => exoSecond(rng, true);


  /* ---------- 8. résoudre une équation par factorisation (cours absent : conventions FWB) ---------- */
  const RAPPEL_FACTEQ = { points: ["Pour résoudre par factorisation, ramène tout d'un côté : … = 0.",
    "Ne divise jamais par x : tu perdrais la solution x = 0. Mets x en facteur.",
    "Facteur commun : ax² + bx = x(ax + b).", "a² − b² = (a − b)(a + b). a² ± 2ab + b² = (a ± b)².",
    "Trinôme x² + bx + c : cherche deux nombres de somme b et de produit c.",
    "Un produit est nul si un facteur est nul. Chaque facteur égal à 0 donne une solution.", "Écris S = {…}."], pages: PG };
  /* Contrôle exact : chaque solution annule le polynôme a·x² + b·x + c, et il n'y en a pas d'autre. */
  function exoFactEq(enonce, tip, coefs, racines, erreurs, corrige) {
    const sol = ensembleTrie(racines.map((r) => F(r)));
    return exo.ensemble({ enonce, tip, bonne: S(sol), affiche: S(sol), erreurs, corrige, pages: [PG],
      meta: { eq2: { coefs, nb: sol.length }, solution: sol.map(String) } });
  }
  /* A : mettre x en facteur, sans diviser par x. */
  function genFEA(rng) {
    const a = rng.int(1, 4); let r = 0; while (Math.abs(r) < 2) r = rng.int(-8, 8);
    const rearrange = rng.bool(); const cible = ensembleTrie([F(0), F(r)]);
    const lhs = a === 1 ? 'x²' : `${a}x²`;
    const enonce = rearrange ? `Résous ${lhs} = ${aff(a * r)}x.` : `Résous ${poly(a, -a * r, 0)} = 0.`;
    const err = [
      { code: 'solution_zero_perdue', saisie: S([F(r)]) }, { code: 'signe_racine_inverse', saisie: S(ensembleTrie([F(0), F(-r)])) },
      { code: 'une_seule_solution', saisie: S([F(0)]) },
    ];
    if (a > 1) err.push({ code: 'coefficient_oublie', saisie: S(ensembleTrie([F(0), F(a * r)])) });
    const lignes = [rearrange ? `On ramène tout à gauche : ${poly(a, -a * r, 0)} = 0.` : 'Les deux termes contiennent x : on le met en facteur.',
      `x(${bin(a, -a * r)}) = 0.`, `x = 0 ou ${bin(a, -a * r)} = 0, donc x = ${aff(r)}.`, `${ecrireS(cible)}.`];
    return exoFactEq(enonce, "Ramène tout d'un côté, puis mets x en facteur. Ne divise jamais par x.", [a, -a * r, 0], [0, r], err, lignes);
  }
  /* B : produits remarquables et carrés parfaits. */
  function genFEB(rng) {
    const k = rng.int(2, 9); const forme = rng.int(1, 4);
    if (forme === 4) {
      const s = rng.pick([1, -1]); const cible = [-s * k];
      return exoFactEq(`Résous ${poly(1, s * 2 * k, k * k)} = 0.`, 'Repère un carré parfait : a² ± 2ab + b². Factorise, puis annule le facteur.', [1, s * 2 * k, k * k], cible,
        [{ code: 'produit_remarquable_confondu', saisie: S(ensembleTrie([F(k), F(-k)])) }, { code: 'signe_racine_inverse', saisie: S([F(s * k)]) }, { code: 'racine_carree_oubliee', saisie: S([F(-s * k * k)]) }],
        [`C'est un carré parfait : (${facteur(-cible[0])})² = 0.`, `Donc ${facteur(-cible[0])} = 0.`, `x = ${aff(cible[0])}. ${ecrireS([F(cible[0])])}.`]);
    }
    const a = forme === 2 ? rng.int(2, 4) : 1;
    const enonce = forme === 3 ? `Résous x² = ${k * k}.` : `Résous ${poly(a, 0, -a * k * k)} = 0.`;
    const cible = ensembleTrie([F(k), F(-k)]);
    const lignes = [forme === 3 ? `On ramène tout à gauche : x² − ${k * k} = 0.` : a > 1 ? `On met ${a} en facteur : ${a}(x² − ${k * k}) = 0.` : `${k * k} est le carré de ${k}.`,
      `x² − ${k * k} = (${facteur(k)})(${facteur(-k)}).`, `x = ${k} ou x = −${k}.`, `${ecrireS(cible)}.`];
    return exoFactEq(enonce, 'Repère a² − b². Factorise en (a − b)(a + b), puis annule chaque facteur.', [a, 0, -a * k * k], [k, -k],
      [{ code: 'produit_remarquable_confondu', saisie: S([F(k)]) }, { code: 'une_seule_solution', saisie: S([F(-k)]) }, { code: 'racine_carree_oubliee', saisie: S(ensembleTrie([F(k * k), F(-k * k)])) }], lignes);
  }
  /* C : trinôme x² + bx + c, par somme et produit. */
  function genFEC(rng) {
    const [r1, r2] = racinesDistinctes(rng); const b = -(r1 + r2); const c = r1 * r2; const rearrange = rng.bool();
    const err = [
      { code: 'signe_racine_inverse', saisie: S(ensembleTrie([F(-r1), F(-r2)])) }, { code: 'une_seule_solution', saisie: S([F(r1)]) },
      { code: 'facteurs_additionnes', saisie: S([F(-(r1 + r2), 2)]) },
    ];
    if (rearrange) { const faux = racines(b, -c); if (faux) err.push({ code: 'signe_non_change', saisie: S(ensembleTrie(faux)) }); }
    const lignes = [rearrange ? `On ramène tout à gauche : ${poly(1, b, c)} = 0.` : `On cherche deux nombres : somme ${aff(-b)}, produit ${aff(c)}.`,
      `Somme ${aff(-b)} et produit ${aff(c)} : ${aff(r1)} et ${aff(r2)}.`, `(${facteur(r1)})(${facteur(r2)}) = 0.`, `${ecrireS(ensembleTrie([F(r1), F(r2)]))}.`];
    if (!rearrange) lignes[0] = `On cherche deux nombres qui additionnés valent ${aff(-b)}.`;
    return exoFactEq(rearrange ? `Résous ${poly(1, b, 0)} = ${aff(-c)}.` : `Résous ${poly(1, b, c)} = 0.`,
      'Cherche deux nombres de somme −b et de produit c. Puis annule chaque facteur.', [1, b, c], [r1, r2], err, lignes);
  }


  /* ---------- 9. règle de Horner (cours absent : conventions FWB) ---------- */
  const RAPPEL_HORNER = { points: ["Si P(r) = 0, alors (x − r) divise P(x).",
    "Grille de Horner : écris les coefficients de P, avec la racine r à gauche.",
    "Recopie le premier coefficient. Chaque case suivante = coefficient + r × case précédente du résultat.",
    "Le dernier nombre est le reste. Il doit valoir 0.", "Les autres nombres sont les coefficients du quotient.",
    "Ensuite P(x) = (x − r) × quotient. Factorise le quotient, puis annule chaque facteur.",
    "Une racine entière divise le terme constant du polynôme."], pages: PG };
  const polyN = (cs) => {
    const n = cs.length - 1;
    return cs.map((c, i) => [c, n - i]).filter(([c]) => c).map(([c, p], i) => {
      const k = Math.abs(c) === 1 && p > 0 ? '' : String(Math.abs(c));
      const x = p === 0 ? '' : p === 1 ? 'x' : `x${P.exposant(p)}`;
      return `${i === 0 ? (c < 0 ? '−' : '') : (c < 0 ? ' − ' : ' + ')}${k}${x}`;
    }).join('');
  };
  /* Grille de Horner : b0 = a0, bk = ak + r × b(k-1). Renvoie le quotient et le reste. */
  function horner(cs, r) {
    const b = [cs[0]];
    for (let k = 1; k < cs.length; k++) b.push(cs[k] + r * b[k - 1]);
    return { quotient: b.slice(0, -1), reste: b[b.length - 1] };
  }
  const evalP = (cs, x) => cs.reduce((acc, c) => acc * x + c, 0);
  const listeS = (vals) => vals.map((v) => aff(v)).join(', ');
  function polynomeTroisRacines(rng) {
    let rs; do { rs = [rng.int(-5, 5), rng.int(-5, 5), rng.int(-5, 5)]; } while (rs.some((r) => !r) || new Set(rs).size < 3);
    const [r1, r2, r3] = rs;
    return { rs, coefs: [1, -(r1 + r2 + r3), r1 * r2 + r1 * r3 + r2 * r3, -r1 * r2 * r3] };
  }
  /* Deux étapes communes : le quotient par la grille, puis toutes les solutions. */
  function etapesHorner(coefs, r, rs) {
    const { quotient } = horner(coefs, r);
    const g = (c) => (c < 0 ? `(${aff(c)})` : String(c));
    const lignes = [`On recopie le premier coefficient : ${coefs[0]}.`];
    let prec = coefs[0];
    for (let k = 1; k < coefs.length; k++) {
      const b = coefs[k] + r * prec;
      lignes.push(`${aff(coefs[k])} + ${g(r)} × ${g(prec)} = ${aff(b)}.`); prec = b;
    }
    lignes.push(`Le reste vaut ${prec}. Quotient : ${listeS(quotient)}.`);
    const faux1 = horner(coefs, -r).quotient;
    const faux2 = [coefs[0], coefs[1] + r * coefs[0], coefs[2] + r * coefs[1]];
    const etape1 = exo.entiers({
      enonce: `Avec Horner, donne les coefficients du quotient de P(x) par (${facteur(r)}). Sépare-les par des virgules.`,
      tip: 'Recopie le premier coefficient. Chaque case suivante = coefficient + r × case précédente du résultat.',
      bonne: quotient, affiche: listeS(quotient), saisie: { variables: [] },
      erreurs: [{ code: 'horner_mauvais_signe', saisie: faux1 }, { code: 'horner_somme_mal_faite', saisie: faux2 }, { code: 'reste_inclus', saisie: [...quotient, 0] }],
      corrige: lignes, pages: [PG],
    });
    const sol = ensembleTrie(rs.map((v) => F(v))); const sansDepart = ensembleTrie(rs.filter((v) => v !== r).map((v) => F(v)));
    const [q1, q2] = rs.filter((v) => v !== r);
    const etape2 = exo.ensemble({
      enonce: `Avec ce quotient, donne toutes les solutions de P(x) = 0.`,
      tip: 'Les racines de P sont r et celles du quotient. Factorise le quotient ou utilise Δ.',
      bonne: S(sol), affiche: S(sol),
      erreurs: [{ code: 'racine_de_depart_oubliee', saisie: S(sansDepart) }, { code: 'signe_racine_inverse', saisie: S(ensembleTrie(rs.map((v) => F(-v)))) }, { code: 'une_seule_solution', saisie: S([F(r)]) }],
      corrige: [`P(x) = (${facteur(r)})(${polyN([1, quotient[1], quotient[2]])}).`, `Le quotient se factorise : (${facteur(q1)})(${facteur(q2)}).`, `Solutions : ${aff(r)}, ${aff(q1)} et ${aff(q2)}.`, `${ecrireS(sol)}.`],
      pages: [PG],
    });
    return [etape1, etape2];
  }
  const metaHorner = (coefs, r, rs, extra) => ({ horner: { coefs, r, quotient: horner(coefs, r).quotient, racines: rs, ...extra } });
  /* A : la racine est donnée. */
  function genHornerA(rng) {
    const { rs, coefs } = polynomeTroisRacines(rng); const r = rng.pick(rs);
    return exo.etapes({
      enonce: `P(x) = ${polyN(coefs)}. On sait que ${aff(r)} est racine de P.`,
      tip: 'Horner : on divise P(x) par (x − r) quand r est racine. Puis on factorise le quotient.',
      etapes: etapesHorner(coefs, r, rs), pages: [PG], meta: metaHorner(coefs, r, rs, {}),
    });
  }
  /* B : il faut d'abord trouver une racine parmi les candidats. */
  function genHornerB(rng) {
    const { rs, coefs } = polynomeTroisRacines(rng); const r = rng.pick(rs);
    const diviseurs = []; for (let d = 1; d <= Math.abs(coefs[3]); d++) if (Math.abs(coefs[3]) % d === 0) diviseurs.push(d, -d);
    const non = rng.shuffle(diviseurs.filter((v) => v <= 12 && v >= -12 && evalP(coefs, v) !== 0));
    for (let v = -6; non.length < 3 && v <= 6; v++) if (v && !non.includes(v) && evalP(coefs, v) !== 0) non.push(v);
    const cand = rng.shuffle([r, ...non.slice(0, 3)]);
    const opts = cand.map((v, i) => ({ id: 'abcd'[i], texte: `x = ${aff(v)}`, v }));
    const etape0 = exo.choix({
      enonce: 'Quel candidat est une racine de P ?',
      tip: 'Une racine entière divise le terme constant. Calcule P(r) pour chaque candidat.',
      bonne: opts.find((o) => o.v === r).id, affiche: `x = ${aff(r)}`, saisie: { options: opts.map((o) => ({ id: o.id, texte: o.texte })) },
      erreurs: opts.filter((o) => o.v !== r).map((o) => ({ code: 'candidat_non_verifie', saisie: o.id })),
      corrige: [`On calcule P(${aff(r)}) : on trouve ${evalP(coefs, r)}.`, `${aff(r)} est donc une racine de P.`], pages: [PG],
    });
    const [e1, e2] = etapesHorner(coefs, r, rs);
    return exo.etapes({
      enonce: `P(x) = ${polyN(coefs)}. Trouve toutes ses racines avec Horner.`,
      tip: 'Cherche une racine entière, divise avec Horner, puis factorise le quotient.',
      etapes: [etape0, e1, e2], pages: [PG], meta: metaHorner(coefs, r, rs, { candidats: cand }),
    });
  }

  G.registerModule({
    id: 'diag-maths', type: 'diagnostic', discipline: 'maths', titre: 'Diagnostic maths', version: 1, statut: 'a_aligner',
    description: 'Je cherche où ça coince, des fractions au second degré avec CE.',
    sources: [PG],
    maillons: [
      { id: 'fractions', titre: 'Fractions numériques', rappel: RAPPELS.fractions, generateurs: [{ id: 'frac_a', genere: genFracA }, { id: 'frac_b', genere: genFracB }] },
      { id: 'equations_1er', titre: 'Équations du premier degré', rappel: RAPPELS.equations_1er, generateurs: [{ id: 'eq1_a', genere: genEqA }, { id: 'eq1_b', genere: genEqB }] },
      { id: 'factorisation', titre: 'Factorisation', rappel: RAPPELS.factorisation, generateurs: [{ id: 'facto_a', genere: genFactoA }, { id: 'facto_b', genere: genFactoB }] },
      { id: 'produit_nul', titre: 'Produit nul', rappel: RAPPELS.produit_nul, generateurs: [{ id: 'nul_a', genere: genNulA }, { id: 'nul_b', genere: genNulB }] },
      { id: 'equations_factorisation', titre: 'Résoudre par factorisation', questions: 3, rappel: RAPPEL_FACTEQ, generateurs: [{ id: 'feq_a', genere: genFEA }, { id: 'feq_b', genere: genFEB }, { id: 'feq_c', genere: genFEC }] },
      { id: 'horner', titre: 'Règle de Horner', rappel: RAPPEL_HORNER, generateurs: [{ id: 'horner_a', genere: genHornerA }, { id: 'horner_b', genere: genHornerB }] },
      { id: 'conditions_existence', titre: "Conditions d'existence", rappel: RAPPELS.conditions_existence, generateurs: [{ id: 'ce_a', genere: genCEA }, { id: 'ce_b', genere: genCEB }] },
      { id: 'equations_fractionnaires', titre: 'Équations fractionnaires avec rejet', rappel: RAPPELS.equations_fractionnaires, generateurs: [{ id: 'fraceq_a', genere: genFracEqA }, { id: 'fraceq_b', genere: genFracEqB }] },
      { id: 'equations_2nd_degre_ce', titre: 'Second degré avec conditions d\'existence', rappel: RAPPEL_SECOND, generateurs: [{ id: 'sec_a', genere: genSecA }, { id: 'sec_b', genere: genSecB }] },
    ],
  });
})(globalThis);
