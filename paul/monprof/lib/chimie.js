/* Chimie pure : masses atomiques (2 décimales), formules, nomenclature, chiasme, pondération. */
(function (G) {
  const P = (G.PPC = G.PPC || {});
  const { pgcd, nettoyerSaisie, normTexte, Frac } = P;
  const NA = 6e23;
  const VM = 22.4;

  /* nom, masse atomique (2 décimales comme au cours), diatomique à l'état simple */
  const EL = {
    H: ['hydrogène', 1.01, 1], Li: ['lithium', 6.94], Be: ['béryllium', 9.01], B: ['bore', 10.81],
    C: ['carbone', 12.01], N: ['azote', 14.01, 1], O: ['oxygène', 16.00, 1], F: ['fluor', 19.00, 1],
    Na: ['sodium', 22.99], Mg: ['magnésium', 24.31], Al: ['aluminium', 26.98], Si: ['silicium', 28.09],
    P: ['phosphore', 30.97], S: ['soufre', 32.06], Cl: ['chlore', 35.45, 1], K: ['potassium', 39.10],
    Ca: ['calcium', 40.08], Cr: ['chrome', 52.00], Mn: ['manganèse', 54.94], Fe: ['fer', 55.85],
    Ni: ['nickel', 58.69], Cu: ['cuivre', 63.55], Zn: ['zinc', 65.38], Ga: ['gallium', 69.72],
    Br: ['brome', 79.90, 1], Rb: ['rubidium', 85.47], Sr: ['strontium', 87.62], Ag: ['argent', 107.87],
    I: ['iode', 126.90, 1], Ba: ['baryum', 137.33], Pt: ['platine', 195.08], Au: ['or', 196.97],
    Hg: ['mercure', 200.59], Pb: ['plomb', 207.20],
  };
  const ELEMENTS = {};
  Object.keys(EL).forEach((s) => { ELEMENTS[s] = { s, nom: EL[s][0], Ar: EL[s][1], diat: !!EL[s][2] }; });

  /* ---------- formules ---------- */
  function nettoyerFormule(f) { return nettoyerSaisie(f).replace(/\s+/g, '').replace(/·/g, ''); }

  /* Parenthèses autour d'un bloc sans indice : facultatives, donc supprimées. */
  function canonique(f) {
    let s = nettoyerFormule(f), prec;
    if (!s) return null;
    do { prec = s; s = s.replace(/\(([A-Za-z0-9]+)\)(?!\d)/g, '$1'); } while (s !== prec);
    return s;
  }

  function compterAtomes(f) {
    const s = nettoyerFormule(f);
    const pile = [new Map()];
    const ajoute = (m, a, v) => m.set(a, (m.get(a) || 0) + v);
    let i = 0;
    while (i < s.length) {
      const c = s[i];
      if (c === '(') { pile.push(new Map()); i++; }
      else if (c === ')') {
        i++;
        let n = ''; while (/\d/.test(s[i] || '')) n += s[i++];
        const haut = pile.pop();
        if (!pile.length) return null;
        for (const [a, v] of haut) ajoute(pile[pile.length - 1], a, v * (n ? +n : 1));
      } else if (/[A-Z]/.test(c)) {
        let sym = c; i++;
        if (/[a-z]/.test(s[i] || '')) sym += s[i++];
        let n = ''; while (/\d/.test(s[i] || '')) n += s[i++];
        if (!ELEMENTS[sym]) return null;
        ajoute(pile[pile.length - 1], sym, n ? +n : 1);
      } else return null;
    }
    return pile.length === 1 && pile[0].size ? pile[0] : null;
  }

  function masseMolaire(f) {
    const at = compterAtomes(f);
    if (!at) return null;
    let t = 0; for (const [a, n] of at) t += ELEMENTS[a].Ar * n;
    return Math.round(t * 100) / 100;
  }
  /* Détail rédigé pour les corrigés : MM(H2SO4) = 2 × 1,01 + 32,06 + 4 × 16,00 = 98,08 g/mol */
  function detailMM(f) {
    const at = compterAtomes(f);
    const fr = (x) => x.toFixed(2).replace('.', ',');
    const parts = [...at].map(([a, n]) => (n === 1 ? fr(ELEMENTS[a].Ar) : `${n} × ${fr(ELEMENTS[a].Ar)}`));
    return `MM(${f}) = ${parts.join(' + ')} = ${fr(masseMolaire(f))} g/mol`;
  }
  /* Même calcul en ignorant les indices : erreur typique MM_mal_calculee. */
  function masseSansIndices(f) {
    const at = compterAtomes(f);
    let t = 0; for (const [a] of at) t += ELEMENTS[a].Ar;
    return Math.round(t * 100) / 100;
  }
  /* Indices en bas : seuls les chiffres collés à une lettre ou à une parenthèse fermante. */
  const lire = (t) => String(t).replace(/([A-Za-z)])(\d+)/g, (m, a, d) => a + [...d].map((c) => String.fromCharCode(0x2080 + +c)).join(''));

  /* ---------- nomenclature ---------- */
  const voyelle = (nom) => /^[aeiouyhéèêâ]/i.test(nom);
  const de = (nom) => (voyelle(nom) ? `d'${nom}` : `de ${nom}`);
  const ROMAIN = { 1: 'I', 2: 'II', 3: 'III', 4: 'IV' };

  const METAUX = [
    ...[['Li', 'lithium', 1], ['Na', 'sodium', 1], ['K', 'potassium', 1], ['Be', 'béryllium', 2], ['Mg', 'magnésium', 2],
      ['Ca', 'calcium', 2], ['Sr', 'strontium', 2], ['Ba', 'baryum', 2], ['Al', 'aluminium', 3]]
      .map(([f, nom, v]) => ({ f, nom, vals: [v], transition: false })),
    ...[['Fe', 'fer', [2, 3]], ['Cu', 'cuivre', [1, 2]], ['Pb', 'plomb', [2, 4]], ['Mn', 'manganèse', [2, 4]]]
      .map(([f, nom, vals]) => ({ f, nom, vals, transition: true })),
  ];
  const AMMONIUM = { f: 'NH4', nom: 'ammonium', vals: [1], transition: false, groupe: true };
  const GROUPES = [
    { f: 'OH', nom: 'hydroxyde', val: 1 }, { f: 'NO2', nom: 'nitrite', val: 1 }, { f: 'NO3', nom: 'nitrate', val: 1 },
    { f: 'CO3', nom: 'carbonate', val: 2 }, { f: 'SO3', nom: 'sulfite', val: 2 }, { f: 'SO4', nom: 'sulfate', val: 2 },
    { f: 'PO3', nom: 'phosphite', val: 3 }, { f: 'PO4', nom: 'phosphate', val: 3 },
  ];
  const ACIDE_TERNAIRE = { NO2: 'nitreux', NO3: 'nitrique', CO3: 'carbonique', SO3: 'sulfureux', SO4: 'sulfurique', PO3: 'phosphoreux', PO4: 'phosphorique' };
  const ANIONS = [
    { f: 'F', ure: 'fluorure', hyd: 'fluorhydrique', val: 1 }, { f: 'Cl', ure: 'chlorure', hyd: 'chlorhydrique', val: 1 },
    { f: 'Br', ure: 'bromure', hyd: 'bromhydrique', val: 1 }, { f: 'I', ure: 'iodure', hyd: 'iodhydrique', val: 1 },
    { f: 'S', ure: 'sulfure', hyd: 'sulfhydrique', val: 2 },
  ];
  const OXYGENE = { f: 'O', val: 2 };
  const OXYDES_NM = [
    ['CO', 'C', 1, 1], ['CO2', 'C', 1, 2], ['NO', 'N', 1, 1], ['NO2', 'N', 1, 2], ['N2O', 'N', 2, 1], ['N2O3', 'N', 2, 3],
    ['N2O5', 'N', 2, 5], ['SO2', 'S', 1, 2], ['SO3', 'S', 1, 3], ['P2O3', 'P', 2, 3], ['P2O5', 'P', 2, 5],
    ['Cl2O', 'Cl', 2, 1], ['Cl2O7', 'Cl', 2, 7], ['SiO2', 'Si', 1, 2],
  ].map(([f, X, nX, nO]) => ({ f, X, nX, nO }));
  const PREFIXES = { 1: 'mono', 2: 'di', 3: 'tri', 4: 'tétra', 5: 'penta', 6: 'hexa', 7: 'hepta', 8: 'octa' };

  const indices = (vA, vB) => { const g = pgcd(vA, vB); return [vB / g, vA / g]; };
  const ecrire = (f, n, groupe) => (n === 1 ? f : groupe ? `(${f})${n}` : f + n);
  function chiasme(cat, an) {
    const [nc, na] = indices(cat.val, an.val);
    return ecrire(cat.f, nc, cat.groupe) + ecrire(an.f, na, an.groupe);
  }
  const romain = (c) => (c.transition ? ` (${ROMAIN[c.val]})` : '');

  function cationAvec(m, val) { return { f: m.f, nom: m.nom, val, groupe: !!m.groupe, transition: m.transition, vals: m.vals }; }

  /* Construit un composé : formule, noms acceptés, formule générale, nom de la formule générale. */
  function composer(type, cat, an) {
    const c = { type, cat, an, formule: chiasme(cat, an) };
    const r = romain(cat);
    const unNom = (n) => { c.noms = [n]; c.nom = n; };
    if (type === 'hydroxyde') { unNom(`hydroxyde ${de(cat.nom)}${r}`); c.generale = 'MOH'; c.nomGenerale = 'hydroxyde'; }
    else if (type === 'oxyde_metallique') { unNom(`oxyde ${de(cat.nom)}${r}`); c.generale = 'MO'; c.nomGenerale = 'oxyde métallique'; }
    else if (type === 'sel_binaire') { unNom(`${an.ure} ${de(cat.nom)}${r}`); c.generale = 'MX'; c.nomGenerale = 'sel binaire'; }
    else if (type === 'sel_ternaire') { unNom(`${an.nom} ${de(cat.nom)}${r}`); c.generale = 'MXO'; c.nomGenerale = 'sel ternaire'; }
    else if (type === 'acide_binaire') {
      c.noms = [`${an.ure} d'hydrogène`, `acide ${an.hyd}`]; c.nom = c.noms[0]; c.generale = 'HX'; c.nomGenerale = 'acide binaire';
    } else if (type === 'acide_ternaire') {
      c.noms = [`${an.nom} d'hydrogène`, `acide ${ACIDE_TERNAIRE[an.f]}`]; c.nom = c.noms[0];
      c.generale = 'HXO'; c.nomGenerale = 'acide ternaire';
    }
    return c;
  }
  const H = { f: 'H', nom: 'hydrogène', val: 1 };

  /* Composé aléatoire d'un des types demandés. */
  function composeAleatoire(rng, types) {
    const type = rng.pick(types);
    const metal = () => { const m = rng.pick(METAUX); return cationAvec(m, rng.pick(m.vals)); };
    const cationNH4 = () => cationAvec(AMMONIUM, 1);
    switch (type) {
      case 'hydroxyde': return composer(type, rng.bool(0.1) ? cationNH4() : metal(), { ...GROUPES[0], groupe: true });
      case 'oxyde_metallique': return composer(type, metal(), OXYGENE);
      case 'sel_binaire': return composer(type, metal(), rng.pick(ANIONS));
      case 'sel_ternaire': { const g = rng.pick(GROUPES.slice(1)); return composer(type, rng.bool(0.12) ? cationNH4() : metal(), { ...g, groupe: true }); }
      case 'acide_binaire': return composer(type, H, rng.pick(ANIONS));
      case 'acide_ternaire': return composer(type, H, { ...rng.pick(GROUPES.slice(1)), groupe: true });
      default: throw new Error('type inconnu ' + type);
    }
  }

  function preOxyde(n) {
    const p = PREFIXES[n];
    return n === 1 || n >= 4 ? p.slice(0, -1) : p;
  }
  /* Oxyde non métallique : monoxyde d'azote, trioxyde de diazote, pentoxyde de diphosphore. */
  function oxydeNonMetallique(o) {
    const nom = ELEMENTS[o.X].nom;
    const cible = o.nX > 1 ? `${PREFIXES[o.nX]}${nom}` : nom;
    const nomPrincipal = `${preOxyde(o.nO)}oxyde ${de(cible)}`;
    const alt = `${PREFIXES[o.nO]}oxyde ${de(cible)}`;
    return { type: 'oxyde_non_metallique', formule: o.f, nom: nomPrincipal, noms: [nomPrincipal, alt], generale: 'XO', nomGenerale: 'oxyde non métallique' };
  }

  /* Écritures fausses classiques pour une formule construite par chiasme. */
  function fautesFormule(c) {
    const { cat, an } = c;
    const [nc, na] = indices(cat.val, an.val);
    const g = pgcd(cat.val, an.val);
    const r = [];
    /* Les codes les plus spécifiques d'abord : en cas d'écriture identique, le premier code gagne. */
    if (cat.transition) {
      const autre = cat.vals.find((v) => v !== cat.val);
      if (autre) r.push({ code: 'valence_metal_ignoree', saisie: chiasme({ ...cat, val: autre }, an) });
    }
    if (g > 1) r.push({ code: 'indices_non_simplifies', saisie: ecrire(cat.f, nc * g, cat.groupe) + ecrire(an.f, na * g, an.groupe) });
    if ((nc > 1 && cat.groupe) || (na > 1 && an.groupe)) r.push({ code: 'parentheses_oubliees', saisie: (nc > 1 ? cat.f + nc : cat.f) + (na > 1 ? an.f + na : an.f) });
    r.push({ code: 'indices_non_croises', saisie: ecrire(cat.f, cat.val, cat.groupe) + ecrire(an.f, an.val, an.groupe) });
    r.push({ code: 'ordre_inverse', saisie: ecrire(an.f, na, an.groupe) + ecrire(cat.f, nc, cat.groupe) });
    r.push({ code: 'indices_oublies', saisie: cat.f + an.f });
    return r;
  }

  /* ---------- pondération ---------- */
  function ponderer(reactifs, produits) {
    const esp = [...reactifs, ...produits];
    const mats = esp.map(compterAtomes);
    if (mats.some((m) => !m)) return null;
    const els = [...new Set(mats.flatMap((m) => [...m.keys()]))];
    const A = els.map((e) => esp.map((_, j) => new Frac((mats[j].get(e) || 0) * (j < reactifs.length ? 1 : -1))));
    const nc = esp.length; const pivots = []; let lig = 0;
    for (let col = 0; col < nc && lig < A.length; col++) {
      let p = lig; while (p < A.length && A[p][col].estZero()) p++;
      if (p === A.length) continue;
      [A[lig], A[p]] = [A[p], A[lig]];
      const d = A[lig][col];
      A[lig] = A[lig].map((x) => x.div(d));
      for (let k = 0; k < A.length; k++) {
        if (k !== lig && !A[k][col].estZero()) { const f = A[k][col]; A[k] = A[k].map((x, j) => x.sub(f.mul(A[lig][j]))); }
      }
      pivots.push(col); lig++;
    }
    const libres = [...Array(nc).keys()].filter((c) => !pivots.includes(c));
    if (libres.length !== 1) return null;
    const v = Array(nc).fill(null).map(() => new Frac(0));
    v[libres[0]] = new Frac(1);
    pivots.forEach((col, i) => { v[col] = A[i][libres[0]].neg(); });
    let ppcm = 1; v.forEach((x) => { ppcm = (ppcm * x.d) / pgcd(ppcm, x.d); });
    const ent = v.map((x) => x.n * (ppcm / x.d));
    if (ent.some((x) => x <= 0)) return null;
    const g = ent.reduce((a, b) => pgcd(a, b));
    return ent.map((x) => x / g);
  }
  function equilibree(coefs, reactifs, produits) {
    const bilan = new Map();
    const tous = [...reactifs, ...produits];
    for (let j = 0; j < tous.length; j++) {
      const at = compterAtomes(tous[j]); if (!at) return false;
      for (const [a, n] of at) bilan.set(a, (bilan.get(a) || 0) + n * coefs[j] * (j < reactifs.length ? 1 : -1));
    }
    return [...bilan.values()].every((x) => x === 0);
  }
  const ecrireEquation = (reactifs, produits, coefs) => {
    const t = (esp, off) => esp.map((f, i) => `${coefs && coefs[off + i] > 1 ? coefs[off + i] + ' ' : ''}${f}`).join(' + ');
    return `${t(reactifs, 0)} → ${t(produits, reactifs.length)}`;
  };

  /* Équations de synthèse, combustion, déplacement : toutes vérifiées par le solveur dans l'autotest. */
  const EQUATIONS = [
    [['Mg', 'O2'], ['MgO']], [['Al', 'O2'], ['Al2O3']], [['P', 'O2'], ['P2O5']], [['H2', 'O2'], ['H2O']],
    [['Fe', 'O2'], ['Fe2O3']], [['N2', 'H2'], ['NH3']], [['Na', 'Cl2'], ['NaCl']], [['Al', 'Br2'], ['AlBr3']],
    [['Mg', 'HCl'], ['MgCl2', 'H2']], [['Al', 'HCl'], ['AlCl3', 'H2']], [['NO', 'O2'], ['NO2']],
    [['HI', 'Cl2'], ['I2', 'HCl']], [['CH4', 'O2'], ['CO2', 'H2O']], [['C4H10', 'O2'], ['CO2', 'H2O']],
    [['Ca', 'O2'], ['CaO']], [['K', 'O2'], ['K2O']], [['Fe', 'Cl2'], ['FeCl3']], [['C3H8', 'O2'], ['CO2', 'H2O']],
    [['NO2', 'H2O'], ['HNO3', 'NO']], [['Ca(OH)2', 'Fe2(SO4)3'], ['Fe(OH)3', 'CaSO4']],
  ];
  /* Neutralisation acide + hydroxyde → sel + eau, tirée au hasard. */
  function neutralisation(rng) {
    const acide = composeAleatoire(rng, ['acide_binaire', 'acide_ternaire']);
    let base;
    do { base = composeAleatoire(rng, ['hydroxyde']); } while (base.cat.groupe);
    const sel = chiasme(base.cat, acide.an);
    return [[acide.formule, base.formule], [sel, 'H2O']];
  }

  /* ---------- substances courantes (nom, formule, gaz à 0 °C) ---------- */
  const SUBSTANCES = [
    { nom: 'eau', f: 'H2O' }, { nom: 'chlorure de sodium', f: 'NaCl' }, { nom: 'glucose', f: 'C6H12O6' },
    { nom: 'hydroxyde de sodium', f: 'NaOH' }, { nom: 'carbonate de calcium', f: 'CaCO3' },
    { nom: 'oxyde de magnésium', f: 'MgO' }, { nom: 'hydroxyde de calcium', f: 'Ca(OH)2' },
    { nom: 'acide sulfurique', f: 'H2SO4' }, { nom: 'chlorure de calcium', f: 'CaCl2' },
    { nom: 'sulfure de fer (II)', f: 'FeS' }, { nom: 'magnésium', f: 'Mg' }, { nom: 'fer', f: 'Fe' },
    { nom: 'cuivre', f: 'Cu' }, { nom: 'aluminium', f: 'Al' }, { nom: 'soufre', f: 'S' },
    { nom: 'dihydrogène', f: 'H2', gaz: 1 }, { nom: 'dioxygène', f: 'O2', gaz: 1 }, { nom: 'diazote', f: 'N2', gaz: 1 },
    { nom: 'dichlore', f: 'Cl2', gaz: 1 }, { nom: 'dioxyde de carbone', f: 'CO2', gaz: 1 }, { nom: 'méthane', f: 'CH4', gaz: 1 },
    { nom: 'ammoniac', f: 'NH3', gaz: 1 }, { nom: 'dioxyde de soufre', f: 'SO2', gaz: 1 },
  ];

  Object.assign(P, {
    NA, VM, ELEMENTS, METAUX, GROUPES, ANIONS, OXYDES_NM, EQUATIONS, SUBSTANCES,
    nettoyerFormule, canonique, compterAtomes, masseMolaire, detailMM, masseSansIndices, lire,
    de, chiasme, composer, composeAleatoire, oxydeNonMetallique, fautesFormule, indices, ecrire,
    ponderer, equilibree, ecrireEquation, neutralisation, cationAvec,
  });
})(globalThis);
