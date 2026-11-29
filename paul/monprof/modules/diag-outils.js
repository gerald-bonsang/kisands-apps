/* Diagnostic des outils transversaux : formules à transformer, notation scientifique, proportionnalité. */
(function (G) {
  const P = G.PPC;
  const { exo, fmtSig } = P;
  const PG = 'Fascicule chimie p. 17, 26 et 35 (outils de calcul)';

  /* ---------- rappels affichés avant chaque série ---------- */
  const RAPPELS = {
    transformer_formule: { points: ["Pour isoler une grandeur, fais la même opération des deux côtés.",
      "Si n = m / MM, alors m = n × MM et MM = m / n.", "Un produit devient un quotient en passant de l'autre côté, et inversement."], pages: PG },
    notation_scientifique: { points: ["On écrit a · 10ⁿ avec a entre 1 et 10.",
      "Grand nombre : n positif. Petit nombre : n négatif. n compte les rangs de la virgule.",
      "Produit : multiplie les a, additionne les exposants. Quotient : divise les a, soustrais les exposants."], pages: PG },
    proportionnalite: { points: ["Si deux grandeurs sont proportionnelles, leur rapport reste le même.",
      "Règle de trois : résultat = donnée × nouvelle valeur / ancienne valeur.", "Si la valeur augmente, le résultat augmente aussi."], pages: PG },
  };

  /* ---------- 1. transformer une formule ---------- */
  /* rel = relation de départ ; chaque cas : grandeur isolée, bonne expression, trois fausses typiques. */
  const CAS = [
    { cl: 'a', rel: 'n = m / MM', cible: 'm', bonne: 'n*MM', f: ['n/MM', 'MM/n', 'n+MM'] },
    { cl: 'b', rel: 'n = m / MM', cible: 'MM', bonne: 'm/n', f: ['m/MM', 'n/m', 'm-n'] },
    { cl: 'a', rel: 'n = V / Vm', cible: 'V', bonne: 'n*Vm', f: ['V/Vm', 'Vm/n', 'n+Vm'] },
    { cl: 'b', rel: 'n = V / Vm', cible: 'Vm', bonne: 'V/n', f: ['V/Vm', 'n/V', 'V-n'] },
    { cl: 'a', rel: 'N = n · NA', cible: 'n', bonne: 'N/NA', f: ['n*NA', 'NA/N', 'N-NA'] },
    { cl: 'b', rel: 'N = n · NA', cible: 'NA', bonne: 'N/n', f: ['n*NA', 'n/N', 'N-n'] },
    { cl: 'a', rel: 'C = n / V', cible: 'n', bonne: 'C*V', f: ['n/V', 'V/C', 'C+V'] },
    { cl: 'b', rel: 'C = n / V', cible: 'V', bonne: 'n/C', f: ['n/V', 'C/n', 'n-C'] },
    { cl: 'a', rel: 'γ = m / V', cible: 'm', bonne: 'γ*V', f: ['m/V', 'V/γ', 'γ+V'] },
    { cl: 'b', rel: 'γ = m / V', cible: 'V', bonne: 'm/γ', f: ['m/V', 'γ/m', 'm-γ'] },
    { cl: 'a', rel: 'C = γ / MM', cible: 'γ', bonne: 'C*MM', f: ['γ/MM', 'MM/C', 'C+MM'] },
    { cl: 'b', rel: 'C = γ / MM', cible: 'MM', bonne: 'γ/C', f: ['γ/MM', 'C/γ', 'γ-C'] },
  ];
  const joli = (e) => e.replace(/\*/g, ' · ').replace(/([/+-])/g, ' $1 ');
  const CODES_F = ['formule_non_transformee', 'formule_inversee', 'operation_additive'];
  const genFormule = (cl) => (rng) => {
    const c = rng.pick(CAS.filter((x) => x.cl === cl));
    return exo.expression({
      tip: 'Fais la même opération des deux côtés pour isoler la grandeur cherchée.', enonce: `${c.rel}. Isole ${c.cible}.`, cible: c.cible, bonne: c.bonne, affiche: `${c.cible} = ${joli(c.bonne)}`,
      saisie: { cible: c.cible, variables: ['n', 'm', 'MM', 'V', 'Vm', 'N', 'NA', 'C', 'γ'] },
      erreurs: c.f.map((e, i) => ({ code: CODES_F[i], saisie: e })),
      corrige: [`On part de ${c.rel}.`, `On fait la même opération des deux côtés pour isoler ${c.cible}.`, `${c.cible} = ${joli(c.bonne)}.`],
      pages: [PG], meta: { rel: c.rel },
    });
  };

  /* ---------- 2. notation scientifique ---------- */
  const milliers = (s) => s.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  function plat(mant, e) {
    const dec = (String(mant).split('.')[1] || '').length;
    const x = Number(`${mant}e${e}`);
    const txt = e >= 0 ? milliers(String(Math.round(x))) : x.toFixed(dec - e);
    return txt.replace('.', ',');
  }
  const s10 = (m, e) => `${String(m).replace('.', ',')} · 10${P.exposant(e)}`;
  const sci = (m, e) => `${m}e${e}`;
  function genSciA(rng) {
    const mant = rng.pick([1.2, 2.5, 3.6, 4.5, 6.4, 7.8, 8.1, 9.5, 3.2, 5.7]); const e = rng.pick([-6, -5, -4, -3, -2, 2, 3, 4, 5, 6, 7]);
    const dec = rng.pick([1, -1]);
    return exo.sci({
      tip: 'Place la virgule après le premier chiffre non nul. Compte les rangs déplacés.', enonce: `Écris ${plat(mant, e)} en notation scientifique.`, bonne: sci(mant, e), affiche: s10(mant, e),
      erreurs: [{ code: 'mantisse_hors_norme', saisie: sci(Number((mant * 10).toPrecision(6)), e - 1) }, { code: 'exposant_signe_inverse', saisie: sci(mant, -e) },
        { code: 'exposant_decale', saisie: sci(mant, e + dec) }],
      corrige: ['Place la virgule après le premier chiffre non nul.', `Compte les rangs déplacés : ${Math.abs(e)}.`, `Résultat : ${s10(mant, e)}.`], pages: [PG], meta: {},
    });
  }
  function genSciB(rng) {
    const prod = rng.bool(); const p = rng.int(-4, 6); const q = rng.int(-4, 6);
    if (prod) {
      const a = rng.int(2, 9); const b = rng.int(2, 9); let m = a * b; let e = p + q;
      const brut = m; if (m >= 10) { m = Number((m / 10).toPrecision(6)); e += 1; }
      const err = [{ code: 'exposants_multiplies', saisie: sci(m, p * q) }, { code: 'exposant_decale', saisie: sci(m, e + 1) }, { code: 'exposant_signe_inverse', saisie: sci(m, -e) }];
      if (brut >= 10) err.push({ code: 'mantisse_hors_norme', saisie: sci(brut, p + q) });
      return exo.sci({ tip: 'Multiplie les nombres, additionne les exposants. Remets le résultat sous la forme a · 10ⁿ.', enonce: `Calcule (${s10(a, p)}) × (${s10(b, q)}), en notation scientifique.`, bonne: sci(m, e), affiche: s10(m, e), erreurs: err,
        corrige: [`Mantisses : ${a} × ${b} = ${brut}.`, `Exposants : ${p} + ${q} = ${p + q}.`, `Résultat : ${s10(m, e)}.`], pages: [PG], meta: {} });
    }
    const [a, b] = rng.pick([[8, 2], [9, 3], [6, 2], [6, 3], [8, 4], [5, 2], [9, 2]]); const m = Number((a / b).toPrecision(6)); const e = p - q;
    return exo.sci({ tip: 'Divise les nombres, soustrais les exposants. Remets le résultat sous la forme a · 10ⁿ.', enonce: `Calcule (${s10(a, p)}) ÷ (${s10(b, q)}), en notation scientifique.`, bonne: sci(m, e), affiche: s10(m, e),
      erreurs: [{ code: 'exposant_mal_combine', saisie: sci(m, p + q) }, { code: 'exposant_signe_inverse', saisie: sci(m, -e) }, { code: 'exposant_decale', saisie: sci(m, e + 1) }, { code: 'exposants_multiplies', saisie: sci(m, p * q) }],
      corrige: [`Mantisses : ${a} ÷ ${b} = ${String(m).replace('.', ',')}.`, `Exposants : ${p} \u2212 ${q} = ${e}.`.replace('-', '\u2212'), `Résultat : ${s10(m, e)}.`], pages: [PG], meta: {} });
  }

  /* ---------- 3. proportionnalité ---------- */
  const SCENES = [
    (a, b, c) => ({ t: `${a} matchs rapportent ${b} points. Combien de points pour ${c} matchs ?`, u: 'points' }),
    (a, b, c) => ({ t: `${a} L de sirop pèsent ${b} kg. Quelle masse pour ${c} L ?`, u: 'kg' }),
    (a, b, c) => ({ t: `${a} billets coûtent ${b} euros. Quel prix pour ${c} billets ?`, u: 'euros' }),
    (a, b, c) => ({ t: `${a} g de Mg donnent ${b} g de MgO. Quelle masse de MgO pour ${c} g de Mg ?`, u: 'g' }),
    (a, b, c) => ({ t: `${a} min de jeu rapportent ${b} XP. Combien d'XP pour ${c} min ?`, u: 'XP' }),
  ];
  const f = (x) => String(x).replace('.', ',');
  function exoProp(rng, a, b, c) {
    const x = (b * c) / a; const s = rng.pick(SCENES)(f(a), f(b), f(c));
    return exo.nombre({
      tip: 'Produit en croix : multiplie en diagonale, puis divise par le nombre restant.', enonce: s.t, bonne: x, affiche: `${fmtSig(x, 3)} ${s.u}`, unite: s.u,
      erreurs: [{ code: 'proportion_inversee', saisie: (a * c) / b }, { code: 'difference_au_lieu_du_rapport', saisie: b + (c - a) }, { code: 'produit_sans_division', saisie: b * c }],
      corrige: [`Rapport : ${f(b)} pour ${f(a)}.`, `Produit en croix : ${f(b)} × ${f(c)} / ${f(a)}.`, `Résultat : ${fmtSig(x, 3)} ${s.u}.`], pages: [PG], meta: { a, b, c },
    });
  }
  function genPropA(rng) {
    const a = rng.int(2, 5); const k = rng.int(2, 9); let c; do { c = rng.int(2, 12); } while (c === a);
    return exoProp(rng, a, a * k, c);
  }
  function genPropB(rng) {
    const a = rng.pick([2, 4, 5, 8, 10]); const b = rng.pick([3.5, 4.5, 6.5, 7.5, 12.5, 2.4, 9.6]); let c; do { c = rng.pick([3, 6, 7, 9, 12, 15, 20, 25]); } while (c === a);
    return exoProp(rng, a, b, c);
  }

  G.registerModule({
    id: 'diag-outils', type: 'diagnostic', discipline: 'transversal', titre: 'Diagnostic outils de calcul', version: 1, statut: 'ok',
    description: 'Je teste tes outils de base : formules, puissances de 10, règle de trois.',
    sources: [PG],
    maillons: [
      { id: 'transformer_formule', titre: 'Transformer une formule', rappel: RAPPELS.transformer_formule, generateurs: [{ id: 'form_a', genere: genFormule('a') }, { id: 'form_b', genere: genFormule('b') }] },
      { id: 'notation_scientifique', titre: 'Notation scientifique', rappel: RAPPELS.notation_scientifique, generateurs: [{ id: 'sci_a', genere: genSciA }, { id: 'sci_b', genere: genSciB }] },
      { id: 'proportionnalite', titre: 'Proportionnalité', rappel: RAPPELS.proportionnalite, generateurs: [{ id: 'prop_a', genere: genPropA }, { id: 'prop_b', genere: genPropB }] },
    ],
  });
})(globalThis);
