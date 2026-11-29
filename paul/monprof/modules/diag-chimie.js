/* Diagnostic chimie : localise le premier maillon cassé de la chaîne UAA 3. */
(function (G) {
  const P = G.PPC;
  const { exo, fmtSig, fmtSci, fmtDec, masseMolaire: MM, masseSansIndices, detailMM, lire: F, NA, VM, ELEMENTS } = P;
  const n2 = (x) => fmtSig(x, 3);
  const P_CH = 'Fascicule chimie';

  /* ---------- rappels affichés avant chaque série (jamais le texte du cours, nos propres mots) ---------- */
  const RAPPELS = {
    mole: { points: ["Une mole est un paquet fixe de 6 · 10²³ entités. Comme une équipe compte toujours 11 joueurs.",
      "n est le nombre de moles, en mol. N est le nombre d'entités.",
      "NA = 6 · 10²³ entités par mole. De n vers N : N = n × NA.",
      "Pour revenir de N vers n : n = N / NA. Une entité est un atome, une molécule ou un ion."], pages: `${P_CH} p. 17 à 19 et 26` },
    nomenclature: { points: ["Pour écrire une formule, note les deux symboles avec leur valence.",
      "Chiasme : la valence de l'un devient l'indice de l'autre. Simplifie ensuite les indices.",
      "Un groupement avec un indice se met entre parenthèses. Le métal ou H passe en premier.",
      "Valence I : OH, NO2, NO3, NH4. Valence II : CO3, SO3, SO4. Valence III : PO3, PO4.",
      "Le chiffre romain donne la valence du métal."], pages: `${P_CH} p. 2, 8 et 10` },
    ponderation: { points: ["Rien ne se perd, rien ne se crée : les atomes se conservent.",
      "On équilibre avec des coefficients devant les formules.", "On ne change jamais les indices d'une formule.",
      "Cl2 est une molécule. 2 Cl, ce sont deux atomes séparés.", "Garde les plus petits nombres entiers possibles."], pages: `${P_CH} p. 11 et 12` },
    lecture_molaire: { points: ["Les coefficients de l'équation pondérée donnent le rapport entre les moles.",
      "Exemple : 2 H2 + O2 → 2 H2O. 2 mol de H2 et 1 mol de O2 donnent 2 mol de H2O.",
      "Règle de trois : n cherché = n donné × coefficient cherché / coefficient donné."], pages: `${P_CH} p. 19 et 35` },
    conversions: { points: ["MM est la masse d'une mole, en g/mol. Additionne les masses atomiques, indices compris.",
      "Masse : m = n × MM, donc n = m / MM.", "Gaz aux CNTP : V = n × Vm, avec Vm = 22,4 L/mol.",
      "Entités : N = n × NA, avec NA = 6 · 10²³. Passe toujours par les moles."], pages: `${P_CH} p. 21, 25 et 26` },
    concentrations: { points: ["Concentration molaire : C = n / V, en mol/L. V s'exprime en litres.",
      "Concentration massique : γ = m / V, en g/L.", "Le lien entre les deux : C = γ / MM.", "Convertis les volumes : mL / 1000 = L, cL / 100 = L."], pages: `${P_CH} p. 28 à 31` },
    stoechiometrie: { points: ["Méthode : équation pondérée, lecture molaire, données et inconnue.",
      "Convertis la donnée en moles : n = m / MM.", "Passe aux moles cherchées avec les coefficients.",
      "Reviens à la masse (m = n × MM) ou au volume (V = n × 22,4).", "Termine par une réponse écrite en phrase."], pages: `${P_CH} p. 35 et 36` },
  };

  /* ---------- 0. la mole et le nombre d'entités (partie 2, p. 17 à 19) : les 3 premiers exercices ---------- */
  const P_MOLE = `${P_CH} p. 17 à 19 et 26 (la mole, N, n, NA)`;
  const N_MOL = [[0.2, '1/5'], [0.5, '1/2'], [0.25, '1/4'], [2, '2'], [3, '3'], [5, '5'], [10, '10'], [20, '20']];
  const ENTITES = [['S', 'atomes'], ['Al', 'atomes'], ['Zn', 'atomes'], ['Fe', 'atomes'], ['K', 'atomes'], ['H2O', 'molécules'], ['CO2', 'molécules'], ['NH3', 'molécules'], ['HCl', 'molécules']];
  const dEnt = (t) => (t === 'atomes' ? "d'atomes" : 'de molécules');
  function genMoleN(rng) {
    const [n, txt] = rng.pick(N_MOL); const [f, t] = rng.pick(ENTITES); const N = n * NA;
    return exo.nombre({
      tip: 'Une mole contient 6 · 10²³ entités. Multiplie les moles par ce nombre.', 
      enonce: `Combien ${dEnt(t)} y a-t-il dans ${txt} mol ${dEnt(t)} ${F(f)} ?`,
      bonne: N, affiche: fmtSci(N), unite: t,
      erreurs: [{ code: 'NA_oublie', saisie: n }, { code: 'operation_inversee', saisie: n / NA }, { code: 'puissance_de_10', saisie: n * NA / 10 }],
      corrige: ['Une mole contient toujours 6 · 10²³ entités.', `N = n × NA = ${txt} × 6 · 10²³ = ${fmtSci(N)}.`], pages: [P_MOLE], meta: { f },
    });
  }
  function genMoleMol(rng) {
    const n = rng.pick([0.001, 0.04, 0.1, 0.5, 2, 4, 10, 100]); const [f, t] = rng.pick(ENTITES); const N = n * NA;
    return exo.nombre({
      tip: 'Pour passer des entités aux moles, divise par 6 · 10²³.', 
      enonce: `Combien de moles représentent ${fmtSci(N)} ${t} ${F(f)} ?`,
      bonne: n, affiche: `${fmtSig(n, 3)} mol`, unite: 'mol',
      erreurs: [{ code: 'operation_inversee', saisie: N * NA }, { code: 'NA_oublie', saisie: N }, { code: 'puissance_de_10', saisie: n * 10 }],
      corrige: ['Une mole contient toujours 6 · 10²³ entités.', `n = N / NA = ${fmtSci(N)} / 6 · 10²³ = ${fmtSig(n, 3)} mol.`], pages: [P_MOLE], meta: { f },
    });
  }
  /* Symboles et unités : à chaque grandeur sa lettre et son unité (tableau de synthèse p. 26). */
  const SYMBOLES = [
    ['la quantité de matière (le nombre de moles)', 'n', ['n', 'N', 'NA', 'm']], ["le nombre d'entités (atomes, molécules ou ions)", 'N', ['n', 'N', 'NA', 'm']],
    ["le nombre d'Avogadro", 'NA', ['n', 'N', 'NA', 'm']],
  ];
  const UNITES_Q = [
    ['la quantité de matière', 'mol', ['mol', 'g', 'entités/mol', 'g/mol']], ["le nombre d'Avogadro", 'entités/mol', ['mol', 'g', 'entités/mol', 'g/mol']],
  ];
  function genMoleSymbole(rng) {
    const unite = rng.bool(0.4);
    const [label, bonne, liste] = unite ? rng.pick(UNITES_Q) : rng.pick(SYMBOLES);
    const opts = rng.shuffle(liste).map((t, i) => ({ id: 'abcd'[i], texte: t }));
    const codeDe = (t) => (unite ? 'unites_confondues' : (t === 'N' && bonne === 'n') || (t === 'n' && bonne === 'N') ? 'N_n_confondus' : 'symboles_confondus');
    return exo.choix({
      tip: unite ? 'Pense au rôle de chaque grandeur. Elle compte des paquets, pèse ou compte des entités par paquet.' : 'Majuscule ou minuscule ? N et n ne désignent pas la même chose. Pense à ce que chacun compte.',
      enonce: unite ? `Quelle est l'unité de ${label} ?` : `Quelle lettre désigne ${label} ?`,
      bonne: opts.find((o) => o.texte === bonne).id, affiche: bonne, saisie: { options: opts },
      erreurs: opts.filter((o) => o.texte !== bonne).map((o) => ({ code: codeDe(o.texte), saisie: o.id })),
      corrige: unite ? [`${label[0].toUpperCase()}${label.slice(1)} s'exprime en ${bonne}.`] : [`${label[0].toUpperCase()}${label.slice(1)} se note ${bonne}.`, 'N compte les entités. n compte les moles.'],
      pages: [P_MOLE], meta: { symbole: bonne },
    });
  }

  /* ---------- 1. nom vers formule ---------- */
  function nomVersFormule(c, rng) {
    const nom = rng.pick(c.noms);
    const { cat, an } = c;
    return exo.formule({
      tip: c.formule.includes('(') ? 'Croise les valences. Un groupement avec un indice se met entre parenthèses.' : 'Écris les symboles avec leur valence. Croise les valences pour trouver les indices.',
      enonce: `Écris la formule de : ${nom}.`,
      bonne: c.formule, affiche: F(c.formule),
      erreurs: P.fautesFormule(c),
      corrige: [`Symboles : ${cat.f} et ${an.f}.`, `Valences : ${cat.f} vaut ${cat.val}, ${an.f} vaut ${an.val}.`,
        "Chiasme : la valence de chaque symbole devient l'indice de l'autre.", `Formule : ${F(c.formule)}.`],
      pages: [`${P_CH} p. 2 (chiasme), p. 8 et 10`], meta: { type: c.type, nom, formule: c.formule },
    });
  }
  const genNomA = (rng) => nomVersFormule(P.composeAleatoire(rng, ['oxyde_metallique', 'sel_binaire', 'hydroxyde', 'acide_binaire']), rng);
  function genNomB(rng) {
    let c;
    do { c = P.composeAleatoire(rng, ['sel_ternaire', 'sel_ternaire', 'hydroxyde']); } while (!c.formule.includes('('));
    return nomVersFormule(c, rng);
  }

  /* ---------- 2. pondération ---------- */
  const DIAT = { H2: 'H', O2: 'O', N2: 'N', Cl2: 'Cl', Br2: 'Br', I2: 'I', F2: 'F' };
  const maxIndice = (f) => Math.max(1, ...(f.match(/\d+/g) || [1]).map(Number));
  function exoPonderation(R, Pr) {
    const coefs = P.ponderer(R, Pr); const tous = [...R, ...Pr];
    const mono = tous.map((f) => DIAT[f] || f);
    const coefsMono = P.ponderer(mono.slice(0, R.length), mono.slice(R.length));
    const suivant = coefs.map((c, i) => (i === coefs.length - 1 ? c + 1 : c));
    const classerCoefficients = (a) => {
      if (a.length !== tous.length) return null;
      if (a.every((x) => x === 1)) return 'pas_pondere';
      if (P.equilibree(a, R, Pr)) return 'coefficients_non_reduits';
      return 'atomes_non_conserves';
    };
    return exo.coefficients({
      tip: 'Compte les atomes de chaque élément. Ajoute des coefficients devant les formules, jamais dans les formules.',
      enonce: `Pondère cette équation : ${F(P.ecrireEquation(R, Pr))}.`,
      saisie: { reactifs: R.map(F), produits: Pr.map(F) },
      bonne: coefs,
      affiche: F(P.ecrireEquation(R, Pr, coefs)),
      classerCoefficients,
      erreurs: [
        { code: 'pas_pondere', saisie: tous.map(() => 1) },
        { code: 'diatomique_oubliee', saisie: coefsMono },
        { code: 'coefficients_non_reduits', saisie: coefs.map((c) => c * 2) },
        { code: 'indice_coefficient_confondus', saisie: tous.map(maxIndice) },
        { code: 'atomes_non_conserves', saisie: suivant },
      ],
      corrige: ['Compte les atomes de chaque élément, des deux côtés.', "Ajoute des coefficients devant les formules, jamais dans les formules.",
        `Équation pondérée : ${F(P.ecrireEquation(R, Pr, coefs))}.`, 'Contrôle : chaque atome est en nombre égal des deux côtés.'],
      pages: [`${P_CH} p. 11 et 12 (pondération)`], meta: { reactifs: R, produits: Pr, coefs },
    });
  }
  const genPondA = (rng) => { const [R, Pr] = rng.pick(P.EQUATIONS.slice(0, 13)); return exoPonderation(R, Pr); };
  function genPondB(rng) {
    if (rng.bool(0.65)) { const [R, Pr] = P.neutralisation(rng); return exoPonderation(R, Pr); }
    const [R, Pr] = rng.pick(P.EQUATIONS.slice(13)); return exoPonderation(R, Pr);
  }

  /* ---------- 3. lecture molaire ---------- */
  function exoMolaire(rng, versProduit) {
    let R, Pr, coefs, d, t;
    do {
      [R, Pr] = rng.pick(P.EQUATIONS); coefs = P.ponderer(R, Pr);
      const idxR = R.map((_, i) => i); const idxP = Pr.map((_, i) => R.length + i);
      d = rng.pick(versProduit ? idxR : idxP); t = rng.pick(versProduit ? idxP : idxR);
    } while (coefs[d] === coefs[t]);
    const tous = [...R, ...Pr]; const k = rng.int(1, 5);
    const x = coefs[d] * k; const res = coefs[t] * k;
    const phrase = versProduit ? `Avec ${x} mol de ${F(tous[d])}, combien de mol de ${F(tous[t])} obtient-on ?` : `Pour obtenir ${x} mol de ${F(tous[d])}, combien de mol de ${F(tous[t])} faut-il ?`;
    return exo.nombre({
      tip: versProduit ? 'Les coefficients donnent le rapport entre les moles. Fais une règle de trois.' : 'Regarde le rapport des coefficients dans l\'équation, puis fais une règle de trois.',
      enonce: `Équation pondérée : ${F(P.ecrireEquation(R, Pr, coefs))}. ${phrase}`,
      bonne: res, affiche: `${res} mol`, unite: 'mol', tol: 0.001,
      erreurs: [{ code: 'coefficient_ignore', saisie: x }, { code: 'rapport_inverse', saisie: (x * coefs[d]) / coefs[t] }, { code: 'coefficient_non_divise', saisie: x * coefs[t] }],
      corrige: [`Lecture molaire : ${coefs[d]} mol de ${F(tous[d])} pour ${coefs[t]} mol de ${F(tous[t])}.`,
        `Rapport : ${coefs[t]} sur ${coefs[d]}.`, `n = ${x} × ${coefs[t]} / ${coefs[d]} = ${res} mol.`],
      pages: [`${P_CH} p. 19 (lecture molaire), p. 35`], meta: { reactifs: R, produits: Pr, coefs },
    });
  }
  const genMolA = (rng) => exoMolaire(rng, true);
  const genMolB = (rng) => exoMolaire(rng, false);

  /* ---------- 4. conversions N, n, m, V ---------- */
  const solides = P.SUBSTANCES.filter((s) => !s.gaz); const gaz = P.SUBSTANCES.filter((s) => s.gaz);
  const NICE_N = [0.25, 0.5, 1, 1.5, 2, 2.5, 3, 4, 5];
  /* Masse molaire fausse typique : indices ignorés (ou molécule diatomique prise pour un atome). */
  function fausseMM(f) {
    const diat = Object.keys(DIAT).includes(f);
    return { val: diat ? ELEMENTS[DIAT[f]].Ar : masseSansIndices(f), code: diat ? 'diatomique_oubliee' : 'MM_mal_calculee' };
  }
  const nomF = (s) => `${s.nom} (${F(s.f)})`;
  function genConvA(rng) {
    const kind = rng.pick(['m_n', 'n_m', 'n_V', 'V_n']);
    const s = rng.pick(kind.includes('V') ? gaz : P.SUBSTANCES); const mm = MM(s.f); const n = rng.pick(NICE_N); const fm = fausseMM(s.f);
    const cor = (liste) => [...liste];
    if (kind === 'n_m') {
      const m = n * mm;
      return exo.nombre({ tip: 'm = n × MM. Calcule d\'abord MM avec les indices.', enonce: `Quelle est la masse de ${n2(n)} mol de ${nomF(s)} ?`, bonne: m, affiche: `${fmtDec(m, 2)} g`, unite: 'g',
        erreurs: [{ code: fm.code, saisie: n * fm.val }, { code: 'operation_inversee', saisie: n / mm }, { code: 'MM_oubliee', saisie: n }],
        corrige: cor([detailMM(s.f), `m = n × MM = ${n2(n)} × ${fmtDec(mm, 2)} = ${fmtDec(m, 2)} g.`]), pages: [`${P_CH} p. 21, p. 26`] });
    }
    if (kind === 'm_n') {
      const m = Math.round(n * mm * 100) / 100; const nn = m / mm;
      return exo.nombre({ tip: 'n = m / MM. Calcule d\'abord MM avec les indices.', enonce: `Combien de mol dans ${fmtDec(m, 2)} g de ${nomF(s)} ?`, bonne: nn, affiche: `${n2(nn)} mol`, unite: 'mol',
        erreurs: [{ code: fm.code, saisie: m / fm.val }, { code: 'operation_inversee', saisie: m * mm }, { code: 'MM_oubliee', saisie: m }],
        corrige: [detailMM(s.f), `n = m / MM = ${fmtDec(m, 2)} / ${fmtDec(mm, 2)} = ${n2(nn)} mol.`], pages: [`${P_CH} p. 21, p. 26`] });
    }
    if (kind === 'n_V') {
      const v = n * VM;
      return exo.nombre({ tip: 'Aux CNTP, Vm = 22,4 L/mol. Pour un volume : V = n × Vm.', enonce: `Quel volume occupent ${n2(n)} mol de ${nomF(s)} aux CNTP ?`, bonne: v, affiche: `${fmtDec(v, 2)} L`, unite: 'L',
        erreurs: [{ code: 'operation_inversee', saisie: n / VM }, { code: 'Vm_confondu', saisie: n * mm }, { code: 'MM_oubliee', saisie: n }],
        corrige: ['Aux CNTP, 1 mol de gaz occupe 22,4 L.', `V = n × Vm = ${n2(n)} × 22,4 = ${fmtDec(v, 2)} L.`], pages: [`${P_CH} p. 25`] });
    }
    const v = Math.round(n * VM * 100) / 100; const nn = v / VM;
    return exo.nombre({ tip: 'Aux CNTP, Vm = 22,4 L/mol. Pour des moles : n = V / Vm.', enonce: `Combien de mol dans ${fmtDec(v, 2)} L de ${nomF(s)} aux CNTP ?`, bonne: nn, affiche: `${n2(nn)} mol`, unite: 'mol',
      erreurs: [{ code: 'operation_inversee', saisie: v * VM }, { code: 'Vm_confondu', saisie: v / mm }, { code: 'puissance_de_10', saisie: v / (VM * 10) }],
      corrige: ['Aux CNTP, 1 mol de gaz occupe 22,4 L.', `n = V / Vm = ${fmtDec(v, 2)} / 22,4 = ${n2(nn)} mol.`], pages: [`${P_CH} p. 25`] });
  }
  function genConvB(rng) {
    const kind = rng.pick(['m_N', 'N_m', 'V_N']);
    const n = rng.pick([0.2, 0.5, 1, 2, 3, 0.25]);
    if (kind === 'V_N') {
      const s = rng.pick(gaz); const v = Math.round(n * VM * 100) / 100; const nn = v / VM;
      return exo.nombre({ tip: 'Passe par les moles : n = V / 22,4, puis N = n × NA.', enonce: `Combien de molécules dans ${fmtDec(v, 2)} L de ${nomF(s)} aux CNTP ?`, bonne: nn * NA, affiche: fmtSci(nn * NA), unite: 'molécules',
        erreurs: [{ code: 'NA_oublie', saisie: nn }, { code: 'Vm_confondu', saisie: v * NA }, { code: 'operation_inversee', saisie: v * VM * NA }],
        corrige: [`n = V / Vm = ${fmtDec(v, 2)} / 22,4 = ${n2(nn)} mol.`, `N = n × NA = ${n2(nn)} × 6 · 10²³ = ${fmtSci(nn * NA)}.`], pages: [`${P_CH} p. 18 et 25`] });
    }
    const s = rng.pick(solides.filter((x) => MM(x.f) * n >= 4)); const mm = MM(s.f);
    if (kind === 'm_N') {
      const m = Math.round(n * mm * 100) / 100; const nn = m / mm;
      return exo.nombre({ tip: 'Passe par les moles : n = m / MM, puis N = n × NA.', enonce: `Combien de molécules dans ${fmtDec(m, 2)} g de ${nomF(s)} ?`, bonne: nn * NA, affiche: fmtSci(nn * NA), unite: 'molécules',
        erreurs: [{ code: 'NA_oublie', saisie: nn }, { code: 'MM_oubliee', saisie: m * NA }, { code: 'operation_inversee', saisie: m * mm * NA }],
        corrige: [detailMM(s.f), `n = m / MM = ${fmtDec(m, 2)} / ${fmtDec(mm, 2)} = ${n2(nn)} mol.`, `N = n × NA = ${fmtSci(nn * NA)}.`], pages: [`${P_CH} p. 18 et 21`] });
    }
    const N = n * NA;
    return exo.nombre({ tip: 'Passe par les moles : n = N / NA, puis m = n × MM.', enonce: `Quelle est la masse de ${fmtSci(N)} molécules de ${nomF(s)} ?`, bonne: n * mm, affiche: `${fmtDec(n * mm, 2)} g`, unite: 'g',
      erreurs: [{ code: 'MM_oubliee', saisie: n }, { code: 'NA_oublie', saisie: N * mm }, { code: 'operation_inversee', saisie: n / mm }],
      corrige: [`n = N / NA = ${fmtSci(N)} / 6 · 10²³ = ${n2(n)} mol.`, detailMM(s.f), `m = n × MM = ${n2(n)} × ${fmtDec(mm, 2)} = ${fmtDec(n * mm, 2)} g.`], pages: [`${P_CH} p. 18 et 21`] });
  }

  /* ---------- 5. concentrations ---------- */
  const SOLUTES = P.SUBSTANCES.filter((s) => ['NaCl', 'NaOH', 'C6H12O6', 'CaCl2', 'H2SO4', 'Ca(OH)2'].includes(s.f));
  function genConcA(rng) {
    const s = rng.pick(SOLUTES); const mlV = rng.pick([100, 200, 250, 500, 50]); const vL = mlV / 1000;
    if (rng.bool()) {
      const n = rng.pick([0.1, 0.2, 0.5, 0.25, 1]); const c = n / vL;
      return exo.nombre({ tip: 'C = n / V, avec V en litres. Convertis d\'abord les mL.', enonce: `On dissout ${n2(n)} mol de ${F(s.f)} dans ${mlV} mL de solution. Calcule C.`, bonne: c, affiche: `${n2(c)} mol/L`, unite: 'mol/L', code1000: 'volume_non_converti',
        erreurs: [{ code: 'volume_non_converti', saisie: n / mlV }, { code: 'formule_non_transformee', saisie: vL / n }, { code: 'operation_inversee', saisie: n * vL }],
        corrige: [`Volume en litres : ${mlV} mL = ${n2(vL)} L.`, `C = n / V = ${n2(n)} / ${n2(vL)} = ${n2(c)} mol/L.`], pages: [`${P_CH} p. 28`] });
    }
    const c = rng.pick([0.1, 0.2, 0.5, 1, 0.25]); const cl = rng.pick([20, 40, 50, 25]); const vl = cl / 100; const n = c * vl;
    return exo.nombre({ tip: 'n = C × V, avec V en litres. Convertis d\'abord les cL.', enonce: `Une solution de ${F(s.f)} vaut ${n2(c)} mol/L. Combien de mol dans ${cl} cL ?`, bonne: n, affiche: `${n2(n)} mol`, unite: 'mol', code1000: 'volume_non_converti', tol: 0.01,
      erreurs: [{ code: 'formule_non_transformee', saisie: c / vl }, { code: 'volume_non_converti', saisie: c * cl }, { code: 'operation_inversee', saisie: vl / c }],
      corrige: [`Volume en litres : ${cl} cL = ${n2(vl)} L.`, `n = C × V = ${n2(c)} × ${n2(vl)} = ${n2(n)} mol.`], pages: [`${P_CH} p. 28 et 31`] });
  }
  function genConcB(rng) {
    const s = rng.pick(SOLUTES.filter((x) => masseSansIndices(x.f) !== MM(x.f))); const mm = MM(s.f); const fm = fausseMM(s.f);
    if (rng.bool()) {
      const c = rng.pick([0.1, 0.2, 0.5, 1, 0.25]); const g = Math.round(c * mm * 100) / 100; const cc = g / mm;
      return exo.nombre({ tip: 'C = γ / MM. Calcule d\'abord MM.', enonce: `Une solution de ${F(s.f)} contient ${fmtDec(g, 2)} g/L. Calcule C.`, bonne: cc, affiche: `${n2(cc)} mol/L`, unite: 'mol/L',
        erreurs: [{ code: 'gamma_C_confondus', saisie: g }, { code: 'formule_non_transformee', saisie: g * mm }, { code: fm.code, saisie: g / fm.val }],
        corrige: [detailMM(s.f), `C = γ / MM = ${fmtDec(g, 2)} / ${fmtDec(mm, 2)} = ${n2(cc)} mol/L.`], pages: [`${P_CH} p. 29`] });
    }
    const c = rng.pick([0.1, 0.2, 0.5, 0.25]); const mlV = rng.pick([100, 250, 500]); const vL = mlV / 1000; const m = c * vL * mm;
    return exo.nombre({ tip: 'Calcule n = C × V (V en litres), puis m = n × MM.', enonce: `Quelle masse de ${F(s.f)} pour ${mlV} mL de solution à ${n2(c)} mol/L ?`, bonne: m, affiche: `${fmtDec(m, 2)} g`, unite: 'g', code1000: 'volume_non_converti',
      erreurs: [{ code: 'MM_oubliee', saisie: c * vL }, { code: 'volume_non_converti', saisie: c * mlV * mm }, { code: 'formule_non_transformee', saisie: (c * vL) / mm }, { code: fm.code, saisie: c * vL * fm.val }],
      corrige: [`n = C × V = ${n2(c)} × ${n2(vL)} = ${n2(c * vL)} mol.`, detailMM(s.f), `m = n × MM = ${n2(c * vL)} × ${fmtDec(mm, 2)} = ${fmtDec(m, 2)} g.`], pages: [`${P_CH} p. 29 et 30`] });
  }

  /* ---------- 6. problèmes stœchiométriques (3 étapes, saisie après résolution sur papier) ---------- */
  const REACTIONS = [
    { R: ['Mg', 'O2'], Pr: ['MgO'], d: 0, t: 2 }, { R: ['Al', 'O2'], Pr: ['Al2O3'], d: 0, t: 2 }, { R: ['H2', 'O2'], Pr: ['H2O'], d: 0, t: 2 },
    { R: ['Na', 'Cl2'], Pr: ['NaCl'], d: 0, t: 2 }, { R: ['Fe', 'S'], Pr: ['FeS'], d: 0, t: 2 }, { R: ['CaCO3'], Pr: ['CaO', 'CO2'], d: 0, t: 2 },
  ];
  const REACTIONS_GAZ = [
    { R: ['Mg', 'HCl'], Pr: ['MgCl2', 'H2'], d: 0, t: 3 }, { R: ['CaCO3', 'HCl'], Pr: ['CaCl2', 'H2O', 'CO2'], d: 0, t: 4 },
    { R: ['CaCO3'], Pr: ['CaO', 'CO2'], d: 0, t: 2 }, { R: ['C4H10', 'O2'], Pr: ['CO2', 'H2O'], d: 0, t: 2 }, { R: ['Al', 'HCl'], Pr: ['AlCl3', 'H2'], d: 0, t: 3 },
  ];
  function exoStoechio(rng, rx, gazFinal) {
    const coefs = P.ponderer(rx.R, rx.Pr); const tous = [...rx.R, ...rx.Pr];
    const fd = tous[rx.d]; const ft = tous[rx.t]; const mmD = MM(fd); const mmT = MM(ft);
    const cands = [5, 10, 12, 15, 20, 24, 25, 30, 40, 50, 60, 100].filter((m) => m / mmD >= 0.2 && m / mmD <= 5);
    const m = rng.pick(cands); const n1 = m / mmD;
    const n1a = Number(n1.toPrecision(3)); const n2v = (n1a * coefs[rx.t]) / coefs[rx.d]; const n2a = Number(n2v.toPrecision(3));
    const fm = fausseMM(fd); const fmT = fausseMM(ft);
    const etape1 = exo.nombre({ tip: 'n = m / MM. Calcule d\'abord MM.', enonce: `Calcule n(${F(fd)}) en mol.`, bonne: n1, affiche: `${n2(n1)} mol`, unite: 'mol',
      erreurs: [{ code: fm.code, saisie: m / fm.val }, { code: 'operation_inversee', saisie: m * mmD }, { code: 'MM_oubliee', saisie: m }],
      corrige: [detailMM(fd), `n = m / MM = ${m} / ${fmtDec(mmD, 2)} = ${n2(n1)} mol.`], pages: [`${P_CH} p. 35 (étape 5)`] });
    const etape2 = exo.nombre({ tip: 'Règle de trois avec les coefficients de l\'équation.', enonce: `Avec n(${F(fd)}) = ${n2(n1a)} mol, calcule n(${F(ft)}).`, bonne: n2v, affiche: `${n2(n2v)} mol`, unite: 'mol',
      erreurs: [{ code: 'rapport_inverse', saisie: (n1a * coefs[rx.d]) / coefs[rx.t] }, { code: 'coefficient_ignore', saisie: n1a }, { code: 'coefficient_non_divise', saisie: n1a * coefs[rx.t] }],
      corrige: [`Lecture molaire : ${coefs[rx.d]} mol de ${F(fd)} pour ${coefs[rx.t]} mol de ${F(ft)}.`, `n = ${n2(n1a)} × ${coefs[rx.t]} / ${coefs[rx.d]} = ${n2(n2v)} mol.`], pages: [`${P_CH} p. 35 (étape 6)`] });
    const etape3 = gazFinal
      ? exo.nombre({ tip: 'V = n × 22,4 aux CNTP.', enonce: `Avec n(${F(ft)}) = ${n2(n2a)} mol, calcule le volume aux CNTP.`, bonne: n2a * VM, affiche: `${fmtDec(n2a * VM, 2)} L`, unite: 'L',
        erreurs: [{ code: 'operation_inversee', saisie: n2a / VM }, { code: 'Vm_confondu', saisie: n2a * mmT }, { code: 'MM_oubliee', saisie: n2a }],
        corrige: [`V = n × Vm = ${n2(n2a)} × 22,4 = ${fmtDec(n2a * VM, 2)} L.`], pages: [`${P_CH} p. 25 et 35 (étape 7)`] })
      : exo.nombre({ tip: 'm = n × MM. Calcule d\'abord MM.', enonce: `Avec n(${F(ft)}) = ${n2(n2a)} mol, calcule la masse de ${F(ft)}.`, bonne: n2a * mmT, affiche: `${fmtDec(n2a * mmT, 2)} g`, unite: 'g',
        erreurs: [{ code: fmT.code, saisie: n2a * fmT.val }, { code: 'operation_inversee', saisie: n2a / mmT }, { code: 'MM_oubliee', saisie: n2a }],
        corrige: [detailMM(ft), `m = n × MM = ${n2(n2a)} × ${fmtDec(mmT, 2)} = ${fmtDec(n2a * mmT, 2)} g.`], pages: [`${P_CH} p. 21 et 35 (étape 7)`] });
    const demande = gazFinal ? `Quel volume de ${F(ft)} aux CNTP ?` : `Quelle masse de ${F(ft)} obtient-on ?`;
    return exo.etapes({ tip: 'Suis la méthode : moles de la donnée, rapport des coefficients, puis masse ou volume.', enonce: `${F(P.ecrireEquation(rx.R, rx.Pr, coefs))}. On part de ${m} g de ${F(fd)}. ${demande}`,
      etapes: [etape1, etape2, etape3], pages: [`${P_CH} p. 35 et 36 (méthode en 7 étapes)`], meta: { reactifs: rx.R, produits: rx.Pr, coefs } });
  }
  const genStoA = (rng) => exoStoechio(rng, rng.pick(REACTIONS), false);
  const genStoB = (rng) => exoStoechio(rng, rng.pick(REACTIONS_GAZ), true);

  G.registerModule({
    id: 'diag-chimie', type: 'diagnostic', discipline: 'chimie', titre: 'Diagnostic chimie', version: 1, statut: 'ok',
    description: 'Je cherche où ça coince, de la formule au problème complet.',
    sources: [`${P_CH} p. 2 à 36`],
    maillons: [
      { id: 'mole', titre: "La mole et le nombre d'entités", questions: 3, bloquant: false, rappel: RAPPELS.mole, generateurs: [{ id: 'mole_N', genere: genMoleN }, { id: 'mole_mol', genere: genMoleMol }, { id: 'mole_symbole', genere: genMoleSymbole }] },
      { id: 'nomenclature', titre: 'Nom vers formule', rappel: RAPPELS.nomenclature, generateurs: [{ id: 'nom_formule_a', genere: genNomA }, { id: 'nom_formule_b', genere: genNomB }] },
      { id: 'ponderation', titre: 'Pondération', rappel: RAPPELS.ponderation, generateurs: [{ id: 'pond_a', genere: genPondA }, { id: 'pond_b', genere: genPondB }] },
      { id: 'lecture_molaire', titre: 'Lecture molaire', rappel: RAPPELS.lecture_molaire, generateurs: [{ id: 'molaire_a', genere: genMolA }, { id: 'molaire_b', genere: genMolB }] },
      { id: 'conversions', titre: 'Conversions N, n, m, V', rappel: RAPPELS.conversions, generateurs: [{ id: 'conv_a', genere: genConvA }, { id: 'conv_b', genere: genConvB }] },
      { id: 'concentrations', titre: 'Concentrations', rappel: RAPPELS.concentrations, generateurs: [{ id: 'conc_a', genere: genConcA }, { id: 'conc_b', genere: genConcB }] },
      { id: 'stoechiometrie', titre: 'Problèmes stœchiométriques', rappel: RAPPELS.stoechiometrie, generateurs: [{ id: 'sto_a', genere: genStoA }, { id: 'sto_b', genere: genStoB }] },
    ],
  });
})(globalThis);
