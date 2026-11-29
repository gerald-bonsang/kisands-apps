/* Constructeur d'exercices : la réponse est calculée par le code, les erreurs typiques aussi. */
(function (G) {
  const P = (G.PPC = G.PPC || {});
  const { lireNombre, proche, facteur10, normTexte, nettoyerSaisie, Frac, evalExpr } = P;

  /* Libellé pour Gérald, indice par défaut pour Paul (phrases de 15 mots maximum). */
  const CODES = {
    autre: ['Erreur non classée', 'Pas tout à fait. Refais le calcul étape par étape.'],
    N_n_confondus: ['N et n confondus', 'N compte les entités. n compte les moles. Relis ce que chaque lettre désigne.'],
    symboles_confondus: ['Symboles des grandeurs confondus', 'Relis le tableau des grandeurs : à chaque grandeur sa lettre.'],
    unites_confondues: ['Unités des grandeurs confondues', 'Chaque grandeur a son unité : mol, entités par mol, gramme.'],
    rejet_mauvaise_racine: ['Mauvaise solution rejetée (la valeur interdite est gardée)', 'On rejette la solution qui annule le dénominateur, pas l\'autre.'],
    denominateur_2a_oublie: ['2a oublié dans la formule du second degré', 'Dans x = (−b ± √Δ) / 2a, on divise par 2a, pas par a.'],
    solution_zero_perdue: ['Solution x = 0 perdue (division par x)', 'Ne divise jamais par x : tu perds la solution x = 0.'],
    horner_mauvais_signe: ['Racine prise avec le mauvais signe dans la grille de Horner', 'On divise par (x − r) : dans la grille, on utilise r, pas −r.'],
    horner_somme_mal_faite: ['Grille de Horner : report ou somme mal fait', 'Chaque case = coefficient + r × case précédente du résultat.'],
    reste_inclus: ['Reste inclus dans le quotient', 'Le dernier nombre de la grille est le reste. Il n\'entre pas dans le quotient.'],
    racine_de_depart_oubliee: ['Racine de départ oubliée', 'P(x) = 0 a aussi la racine de départ, en plus de celles du quotient.'],
    candidat_non_verifie: ['Racine choisie sans la vérifier', 'Calcule P(r) pour chaque candidat : une racine donne 0.'],
    developpement_faux: ['Développement incorrect', 'Distribue chaque terme de la parenthèse. Vérifie les signes.'],
    non_developpe: ['Parenthèses encore présentes', 'Supprime toutes les parenthèses en distribuant, puis regroupe les termes.'],
    equation_non_equivalente: ["Équation qui n'a pas les mêmes solutions", 'Ton équation ne dit pas la même chose. Revois ce que tu as fait des deux côtés.'],
    forme_non_demandee: ['Forme demandée non respectée', 'Relis la consigne : écris exactement la forme demandée.'],
    fraction_restante: ['Fraction encore présente', 'Multiplie chaque terme par le dénominateur commun pour faire disparaître les fractions.'],
    denominateur_commun_faux: ['Dénominateur commun faux', 'Cherche le plus petit polynôme divisible par chaque dénominateur.'],
    non_factorise: ['Expression non écrite comme un produit', 'Écris des facteurs multipliés entre parenthèses, pas une somme.'],
    factorisation_fausse: ['Produit qui ne redonne pas le polynôme', 'Développe ton produit : retrouves-tu le polynôme de départ ?'],
    delta_mal_calcule: ['Discriminant mal calculé', 'Δ = b² − 4ac. Calcule b², puis 4 × a × c, puis soustrais.'],
    technique_inadaptee: ['Technique peu adaptée', 'Regarde la forme du polynôme : facteur commun, carré, ou aucun des deux ?'],
    racine_non_entiere: ['Racine non entière proposée', 'Cherche parmi les diviseurs entiers du terme constant.'],
    nombre_solutions_faux: ['Nombre de solutions faux', 'Le signe de Δ donne le nombre de solutions réelles.'],
    temps: ['Temps écoulé', 'Prends le temps de bien lire, puis accélère petit à petit.'],
    illisible: ['Saisie illisible', "Je ne comprends pas ta saisie. Regarde l'aperçu sous la case."],
    indices_non_croises: ['Chiasme : indices non croisés', "Croise les valences : la valence de l'un devient l'indice de l'autre."],
    indices_oublies: ['Chiasme : indices oubliés', 'Regarde les valences. Il faut des indices pour équilibrer les charges.'],
    parentheses_oubliees: ['Parenthèses oubliées autour du groupement', 'Un groupement avec un indice se met entre parenthèses.'],
    ordre_inverse: ['Ordre des symboles inversé', 'Le métal ou H en premier. Le groupement ou le non-métal à la fin.'],
    indices_non_simplifies: ['Indices non simplifiés', 'Simplifie les indices : divise-les par le même nombre.'],
    valence_metal_ignoree: ['Valence du métal (chiffre romain) ignorée', 'Regarde le chiffre romain : c\'est la valence du métal.'],
    majuscules: ['Majuscules des symboles', 'Chaque symbole commence par une majuscule. Co et CO, ce n\'est pas pareil.'],
    ecriture_formule: ['Bons atomes, écriture fausse', "Les atomes sont bons. L'ordre ou les indices ne vont pas."],
    pas_pondere: ['Équation non pondérée', 'Compte les atomes de chaque côté de la flèche.'],
    diatomique_oubliee: ['Molécule diatomique oubliée (N au lieu de N2)', 'Combien d\'atomes y a-t-il dans une molécule de ce corps ?'],
    coefficients_non_reduits: ['Coefficients non réduits', 'Ça équilibre, mais divise tous les coefficients par le même nombre.'],
    atomes_non_conserves: ['Atomes non conservés', 'Compte les atomes de chaque élément avant et après la flèche.'],
    indice_coefficient_confondus: ['Indice et coefficient confondus', 'Ne touche pas aux indices. Seuls les coefficients devant les formules changent.'],
    coefficient_ignore: ['Coefficients de la lecture molaire ignorés', 'Regarde les coefficients de l\'équation. Ils donnent le rapport entre les moles.'],
    rapport_inverse: ['Rapport des coefficients inversé', 'Mets le coefficient de ce que tu cherches en haut.'],
    coefficient_non_divise: ['Coefficient multiplié sans diviser', 'Divise par le coefficient de la donnée.'],
    MM_mal_calculee: ['Masse molaire mal calculée', 'Recalcule MM : atome par atome, avec les indices.'],
    formule_non_transformee: ['Formule non transformée', 'Isole d\'abord la grandeur cherchée. Que devient la formule ?'],
    operation_inversee: ['Opération inversée (produit au lieu de quotient)', 'Multiplier ou diviser ? Regarde les unités du résultat.'],
    NA_oublie: ['Nombre d\'Avogadro oublié', 'Pour passer de n à N, il faut un nombre. Lequel ?'],
    MM_oubliee: ['Étape par la masse molaire oubliée', 'Passe par les moles. Quelle masse pour une mole ?'],
    Vm_confondu: ['Vm confondu avec MM', 'Pour un volume de gaz, utilise le volume molaire, pas la masse molaire.'],
    puissance_de_10: ['Erreur de puissance de 10', 'Ton résultat est décalé d\'une puissance de 10. Recompte l\'exposant.'],
    unite_confondue: ['Unités confondues (facteur 1000)', 'Vérifie les unités : g ou kg, mL ou L ?'],
    volume_non_converti: ['Volume non converti en litres', 'Le volume se met en litres. Convertis d\'abord.'],
    gamma_C_confondus: ['Concentration massique et molaire confondues', 'γ est en g/L, C est en mol/L. Passe par MM.'],
    n_non_calcule: ['Moles non calculées (masses comparées directement)', 'Calcule d\'abord les moles. Les coefficients parlent en moles.'],
    fractions_terme_a_terme: ['Fractions additionnées terme à terme', 'Pour additionner, mets les fractions sur le même dénominateur.'],
    denominateur_commun_mal_gere: ['Dénominateur commun mal géré', 'Une fois le dénominateur commun trouvé, multiplie aussi le numérateur.'],
    signe_ignore: ['Signe de l\'opération ignoré', 'Relis le signe entre les fractions.'],
    division_non_inversee: ['Division sans inverser la 2e fraction', 'Diviser par une fraction, c\'est multiplier par son inverse.'],
    inversion_mauvaise_fraction: ['Mauvaise fraction inversée', 'On inverse la fraction par laquelle on divise.'],
    signe_non_change: ['Signe non changé en changeant de membre', 'Un terme qui change de côté change de signe.'],
    division_inversee: ['Division inversée dans x = b / a', 'On divise par le coefficient de x, pas l\'inverse.'],
    coefficient_oublie: ['Coefficient oublié', 'Regarde le coefficient devant x ou devant la parenthèse.'],
    terme_oublie: ['Terme constant oublié', 'Déplace aussi le terme constant de l\'autre côté.'],
    terme_non_divise: ['Terme non divisé par le facteur commun', 'Chaque terme se divise par le facteur commun.'],
    signe_perdu: ['Signe perdu en factorisant', 'Développe ton choix pour vérifier : retrouves-tu l\'expression ?'],
    facteur_x_perdu: ['Facteur x perdu en factorisant', 'Développe ton choix pour vérifier : retrouves-tu l\'expression ?'],
    difference_carres_confondue: ['Différence de carrés confondue avec un carré', 'Une différence de carrés donne (a − b)(a + b).'],
    racine_carree_oubliee: ['Racine carrée non prise', 'Il faut la racine carrée du nombre, pas le nombre.'],
    produit_remarquable_confondu: ['Produits remarquables confondus', 'Développe ton choix pour vérifier : retrouves-tu l\'expression ?'],
    double_produit_confondu: ['Double produit mal repéré', 'Le double produit vaut 2 fois a fois b. Compare.'],
    signe_racine_inverse: ['Signe des racines inversé', 'Un produit est nul si un facteur est nul. Résous chaque facteur.'],
    une_seule_solution: ['Une seule solution donnée', 'Chaque facteur peut s\'annuler. Résous les deux.'],
    CE_signe_inverse: ['CE : signe de la valeur interdite inversé', 'Pose dénominateur = 0 et résous. Quel signe obtiens-tu ?'],
    CE_oubliee: ['CE oubliée', 'Chaque dénominateur doit être différent de 0.'],
    denominateur_non_resolu: ['CE : dénominateur non résolu', 'Résous dénominateur = 0 pour trouver x.'],
    une_seule_CE: ['Une seule CE donnée', 'Chaque dénominateur donne sa condition.'],
    solution_non_rejetee: ['Solution trouvée mais non rejetée (CE)', 'Remplace x par ta solution dans le dénominateur. Que se passe-t-il ?'],
    rejet_abusif: ['Solution valide rejetée à tort', 'Compare ta solution avec les CE. Est-elle vraiment interdite ?'],
    produit_en_croix_mal_fait: ['Produit en croix mal fait', 'Produit en croix : numérateur de l\'un fois dénominateur de l\'autre.'],
    arrondi_au_lieu_de_fraction: ['Valeur arrondie au lieu de la fraction exacte', 'Donne la valeur exacte, sous forme de fraction.'],
    mantisse_hors_norme: ['Mantisse hors de [1 ; 10[', 'En notation scientifique, le nombre devant la puissance est entre 1 et 10.'],
    exposant_signe_inverse: ['Signe de l\'exposant inversé', 'Grand nombre : exposant positif. Petit nombre : exposant négatif.'],
    exposant_decale: ['Exposant décalé de 1', 'Compte bien de combien de rangs tu déplaces la virgule.'],
    pas_en_notation_scientifique: ['Pas écrit en notation scientifique', 'Écris sous la forme a · 10 puissance n, avec a entre 1 et 10.'],
    exposants_multiplies: ['Exposants multipliés au lieu d\'être additionnés', 'Produit de puissances de 10 : on additionne les exposants.'],
    proportion_inversee: ['Proportion inversée', 'Plus il y en a, plus ça pèse. Le rapport va dans le même sens.'],
    difference_au_lieu_du_rapport: ['Différence utilisée au lieu du rapport', 'En proportionnalité, on multiplie. On n\'ajoute pas.'],
    resultat_inverse: ['Résultat inversé (fraction à l\'envers)', 'Vérifie ta réponse : la fraction est-elle à l\'endroit ?'],
    x_mal_regroupes: ['x des deux côtés mal regroupés', 'Regroupe les x d\'un seul côté, avec le bon signe.'],
    facteurs_additionnes: ['Facteurs additionnés au lieu d\'être annulés un par un', 'Un produit est nul si UN des facteurs est nul. Résous chaque facteur.'],
    exposant_mal_combine: ['Exposants mal combinés (division)', 'Division de puissances de 10 : on soustrait les exposants.'],
    formule_inversee: ['Formule inversée (a / b au lieu de b / a)', 'Vérifie le rôle de chaque grandeur : laquelle est en haut ?'],
    operation_additive: ['Somme ou différence au lieu de produit ou quotient', 'Entre ces grandeurs, on multiplie ou on divise. On n\'ajoute pas.'],
    produit_sans_division: ['Produit en croix sans division', 'Après le produit en croix, divise par le 3e nombre.'],
  };
  const libelle = (c) => (CODES[c] ? CODES[c][0] : c);

  /* Chaque type sait lire une saisie en valeur canonique et comparer deux valeurs. */
  const TYPES = {
    nombre: {
      lire: (s) => { const r = lireNombre(s); return r ? r.valeur : null; },
      egal: (a, b, sp) => proche(a, b, sp.tol == null ? 0.01 : sp.tol),
      classer: (v, bonne, sp) => {
        const k = facteur10(v, bonne);
        if (k === null) return null;
        return Math.abs(k) === 3 ? (sp.code1000 || 'unite_confondue') : 'puissance_de_10';
      },
    },
    sci: {
      lire: (s) => lireNombre(s),
      egal: (a, b) => proche(a.valeur, b.valeur, 1e-6) && a.sci && Math.abs(a.mant) >= 1 && Math.abs(a.mant) < 10,
      classer: (a, b) => {
        if (!proche(a.valeur, b.valeur, 1e-6)) return null;
        return a.sci ? 'mantisse_hors_norme' : 'pas_en_notation_scientifique';
      },
    },
    formule: {
      lire: (s) => P.canonique(s),
      egal: (a, b) => a === b,
      classer: (a, b) => {
        if (a.toLowerCase() === b.toLowerCase()) return 'majuscules';
        const x = P.compterAtomes(a); const y = P.compterAtomes(b);
        return x && y && x.size === y.size && [...x].every(([k, n]) => y.get(k) === n) ? 'ecriture_formule' : null;
      },
    },
    ensemble: { lire: (s) => P.lireEnsemble(s), egal: P.ensembleEgal },
    fraction: {
      lire: (s) => { const r = Frac.lire(String(s).replace(/^\s*(x|S)\s*=\s*/i, '').replace(/[{}]/g, '')); return r ? r.frac : null; },
      egal: (a, b) => a.eq(b),
      note: (rep) => { const r = Frac.lire(String(rep).replace(/^\s*(x|S)\s*=\s*/i, '').replace(/[{}]/g, '')); return r && !r.reduite ? 'Tu peux encore simplifier la fraction.' : null; },
      classer: (a, b) => (proche(a.valeur(), b.valeur(), 0.01) ? 'arrondi_au_lieu_de_fraction' : null),
    },
    choix: { lire: (s) => (s == null || s === '' ? null : String(s)), egal: (a, b) => a === b },
    coefficients: {
      lire: (r) => {
        const t = Array.isArray(r) ? r : String(r).split(/[\s,;]+/).filter(Boolean);
        const n = t.map((x) => (/^\d+$/.test(String(x).trim()) ? +x : NaN));
        return n.length && n.every((x) => x > 0) ? n : null;
      },
      egal: (a, b) => a.length === b.length && a.every((x, i) => x === b[i]),
      classer: (a, b, sp) => (sp.classerCoefficients ? sp.classerCoefficients(a) : null),
    },
    expression: {
      lire: (r, sp) => {
        let s = String(r == null ? '' : r);
        const i = s.indexOf('=');
        if (i >= 0) {
          const g = nettoyerSaisie(s.slice(0, i)).replace(/ɣ|gamma|Γ/g, 'γ').replace(/\s/g, '');
          if (g !== sp.cible) return null;
          s = s.slice(i + 1);
        }
        const v = POINTS.map((pt) => evalExpr(s, pt));
        return v.every((x) => x !== null) ? v : null;
      },
      egal: (a, b) => a.every((x, i) => proche(x, b[i], 1e-9)),
    },
    entiers: {
      lire: (r) => {
        const t = String(r == null ? '' : r).replace(/[()[\]{}]/g, ' ').split(/[;,\s]+/).filter(Boolean);
        if (!t.length) return null;
        const v = [];
        for (const x of t) { const f = Frac.lire(x); if (!f || !f.frac.estEntier()) return null; v.push(f.frac.n); }
        return v;
      },
      egal: (a, b) => a.length === b.length && a.every((x, i) => x === b[i]),
    },
    texte: {
      lire: (s) => { const t = normTexte(s).replace(/[()]/g, ' ').replace(/\s+/g, ' ').trim(); return t || null; },
      egal: (a, b, sp) => a === b || (sp.alternatives || []).some((x) => normTexte(x).replace(/[()]/g, ' ').replace(/\s+/g, ' ').trim() === a),
    },
  };
  const POINTS = [
    { n: 2, m: 3, MM: 5, V: 7, Vm: 11, N: 13, NA: 17, C: 19, 'γ': 23 },
    { n: 3, m: 7, MM: 2, V: 5, Vm: 13, N: 11, NA: 19, C: 17, 'γ': 29 },
    { n: 5, m: 2, MM: 7, V: 3, Vm: 17, N: 19, NA: 11, C: 13, 'γ': 31 },
  ];

  function creer(type, sp) {
    const T = TYPES[type];
    const bonne = T.lire(sp.bonne, sp);
    if (bonne === null || bonne === undefined) throw new Error(`réponse attendue illisible : ${sp.bonne}`);
    const erreurs = [];
    for (const e of sp.erreurs || []) {
      if (e.saisie === undefined || e.saisie === null) continue;
      const v = T.lire(e.saisie, sp);
      if (v === null || v === undefined || T.egal(v, bonne, sp) || erreurs.some((x) => x.code === e.code || T.egal(v, x.v, sp))) continue;
      erreurs.push({ code: e.code, saisie: e.saisie, indice: e.indice, v });
    }
    const saisie = Object.assign({ type: type === 'sci' ? 'nombre' : type }, sp.saisie || {}, sp.unite ? { unite: sp.unite } : {});
    return {
      type, enonce: sp.enonce, tip: sp.tip || '', saisie, pages: sp.pages || [], corrige: sp.corrige || [], meta: sp.meta || {},
      reponseAffichee: sp.affiche, reponseCanon: sp.bonne, erreurs,
      verifie(rep) {
        const v = T.lire(rep, sp);
        if (v === null || v === undefined) return { ok: false, code: 'illisible' };
        if (T.egal(v, bonne, sp)) return { ok: true, code: null, note: T.note ? T.note(rep, sp) : null };
        const hit = erreurs.find((e) => T.egal(v, e.v, sp));
        if (hit) return { ok: false, code: hit.code };
        const c = T.classer ? T.classer(v, bonne, sp, rep) : null;
        return { ok: false, code: c || 'autre' };
      },
      indice(code) {
        const e = erreurs.find((x) => x.code === code);
        return (e && e.indice) || (sp.indices && sp.indices[code]) || (CODES[code] ? CODES[code][1] : CODES.autre[1]);
      },
    };
  }

  const exo = { etapes(sp) { return { type: 'etapes', enonce: sp.enonce, tip: sp.tip || '', etapes: sp.etapes, pages: sp.pages || [], meta: sp.meta || {}, corrige: sp.etapes.flatMap((e) => e.corrige), saisie: { type: 'etapes' } }; } };
  Object.keys(TYPES).forEach((t) => { exo[t] = (sp) => creer(t, sp); });
  Object.assign(P, { exo, CODES, libelle });
})(globalThis);
