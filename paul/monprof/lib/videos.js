/* Catalogue de vidéos courtes en français, vérifiées le 2026-11-29 : existence, lecture intégrable, durée, vues, « J'aime », note estimée.
   Critères : au plus 8 minutes, au moins 10 000 vues, note estimée d'au moins 4,8 sur 5. Le catalogue détaillé (liens, alternatives écartées) est dans le dépôt privé.
   id : identifiant YouTube ; t : titre ; c : chaîne ; s : durée en secondes (à 6 s près pour certaines) ; v : vues ; a : « J'aime » ; n : note sur 5 ; su : sujets. */
(function (G) {
  const P = (G.PPC = G.PPC || {});
  const VIDEOS = [
    { id: 'RkQ-Q5jL110', t: "Nombre d'Avogadro et quantité de matière", c: 'Paul Olivier', s: 185, v: 244385, a: 3788, n: 4.94, su: ['mole'] },
    { id: 'jGy-NKu0S9k', t: 'La mole : la quantité de matière', c: 'e-profs', s: 181, v: 333168, a: 4864, n: 4.93, su: ['mole'] },
    { id: 'cW7WVh9TfCc', t: 'La mole', c: 'Jonathan Dumas', s: 426, v: 28610, a: 651, n: 4.92, su: ['mole'] },
    { id: 'SPmw2WrTaz4', t: 'Comment calculer une masse molaire', c: 'Paul Olivier', s: 184, v: 390133, a: 7987, n: 4.94, su: ['conversions'] },
    { id: '8WKSzacpaE0', t: 'Comment calculer le nombre de moles', c: 'Paul Olivier', s: 330, v: 581353, a: 14446, n: 4.95, su: ['conversions'] },
    { id: 'BTtXCuAjNHM', t: "Le volume molaire d'un gaz", c: 'Paul Olivier', s: 261, v: 166690, a: 2969, n: 4.96, su: ['conversions'] },
    { id: '2gv9vsJWp8M', t: 'Masse atomique relative et masse moléculaire relative', c: 'Jonathan Dumas', s: 351, v: 16922, a: 353, n: 4.91, su: ['conversions'] },
    { id: 'IgBGKGveCBc', t: 'Volume molaire', c: 'Jonathan Dumas', s: 293, v: 51758, a: 876, n: 4.88, su: ['conversions'] },
    { id: 'APdj3HUvd0c', t: 'Concentration molaire et massique', c: 'Les Bons Profs', s: 294, v: 459558, a: 5837, n: 4.92, su: ['concentrations'] },
    { id: 'u3WKaRtb4DA', t: 'Concentration molaire', c: 'Jonathan Dumas', s: 264, v: 17048, a: 383, n: 4.86, su: ['concentrations'] },
    { id: 'HxI8g6fsdfA', t: 'Équilibrer une équation chimique', c: 'Paul Olivier', s: 289, v: 587678, a: 10669, n: 4.92, su: ['ponderation'] },
    { id: 'A18Recy5YCI', t: 'Ajuster une équation chimique', c: 'e-profs', s: 229, v: 292035, a: 4328, n: 4.9, su: ['ponderation'] },
    { id: 'tnErTePqsv8', t: 'Nomenclature 1 : les hydroxydes', c: 'Jonathan Dumas', s: 195, v: 82773, a: 1483, n: 4.94, su: ['nomenclature'] },
    { id: 'O_jRSqPVE3Q', t: 'Nomenclature 2 : les acides', c: 'Jonathan Dumas', s: 181, v: 61951, a: 1045, n: 4.89, su: ['nomenclature'] },
    { id: 'B39XTtAfkZ0', t: 'Nomenclature 3 : les sels', c: 'Jonathan Dumas', s: 202, v: 49449, a: 790, n: 4.96, su: ['nomenclature'] },
    { id: 'yK0puu6-KnA', t: 'Nomenclature 4 : les oxydes', c: 'Jonathan Dumas', s: 191, v: 44286, a: 806, n: 4.9, su: ['nomenclature'] },
    { id: 'Ht8Ms5uoIw8', t: "Problèmes stœchiométriques 1 : la lecture molaire d'une équation", c: 'Jonathan Dumas', s: 316, v: 71795, a: 1326, n: 4.93, su: ['lecture_molaire', 'stoechiometrie'] },
    { id: 'V8o4RtbtRoA', t: 'Problèmes stœchiométriques 2 : sans excès de réactif', c: 'Jonathan Dumas', s: 462, v: 101561, a: 2088, n: 4.91, su: ['stoechiometrie'] },
    { id: 'WvMgAdWhUf4', t: "Écriture scientifique d'un nombre", c: 'Paul Olivier', s: 402, v: 353097, a: 7163, n: 4.91, su: ['notation_scientifique'] },
    { id: 'D5Fe9Fv6CqQ', t: 'Écrire un nombre avec des puissances de 10', c: 'Yvan Monka', s: 360, v: 442745, a: 9072, n: 4.89, su: ['notation_scientifique'] },
    { id: 'Qd6FDygCqDI', t: 'Résoudre un problème de proportionnalité', c: 'Yvan Monka', s: 324, v: 260109, a: 5970, n: 4.96, su: ['proportionnalite'] },
    { id: 'mAsU47aPDXk', t: 'Additionner des fractions', c: 'Paul Olivier', s: 234, v: 839181, a: 10997, n: 4.88, su: ['fractions'] },
    { id: 'zdwUtcSsbes', t: 'Diviser des fractions', c: 'Paul Olivier', s: 246, v: 99321, a: 1515, n: 4.9, su: ['fractions'] },
    { id: 'ezGlju-nR6s', t: 'Résoudre une équation : méthode simple', c: 'Paul Olivier', s: 258, v: 433329, a: 7042, n: 4.88, su: ['equations_1er'] },
    { id: 'yQ1auuMtMvw', t: 'Résoudre une équation en quelques minutes', c: 'Hedacademy', s: 180, v: 387642, a: 7938, n: 4.94, su: ['equations_1er'] },
    { id: 'SH1hQrsZGsk', t: 'Développer une expression', c: 'Yvan Monka', s: 264, v: 249115, a: 4580, n: 4.95, su: ['developper'] },
    { id: 'UGTFELhE9Dw', t: 'Factoriser avec un facteur commun', c: 'Yvan Monka', s: 348, v: 843087, a: 18200, n: 4.95, su: ['factorisation'] },
    { id: 'VWKNW4aLeG8', t: "Factoriser avec l'identité remarquable a² − b²", c: 'Yvan Monka', s: 432, v: 199700, a: 4132, n: 4.94, su: ['factorisation'] },
    { id: 'EFgwA5f6-40', t: 'Résoudre une équation-produit', c: 'Yvan Monka', s: 156, v: 393007, a: 7575, n: 4.97, su: ['produit_nul'] },
    { id: 'APj1WPPNUgo', t: 'Résoudre une équation-produit : un autre exemple', c: 'Yvan Monka', s: 276, v: 621636, a: 16219, n: 4.93, su: ['produit_nul'] },
    { id: 'TjyVlLByTIM', t: 'Résoudre une équation en factorisant', c: 'Yvan Monka', s: 342, v: 116614, a: 2216, n: 4.93, su: ['equations_factorisation'] },
    { id: 'JHvURO5lEF8', t: 'Factorisation avec la méthode de Horner', c: 'Stéphanie Neven', s: 336, v: 17950, a: 311, n: 4.9, su: ['horner'] },
    { id: 'No22dFN_nJg', t: "Division d'un polynôme avec la méthode de Horner", c: 'Stéphanie Neven', s: 270, v: 42273, a: 744, n: 4.91, su: ['horner'] },
    { id: 'zhY1HD4oLHg', t: 'Résoudre une équation-quotient', c: 'Yvan Monka', s: 180, v: 426260, a: 8021, n: 4.96, su: ['conditions_existence', 'equations_fractionnaires'] },
    { id: '3Loen56LaLo', t: "Fractions algébriques : les conditions d'existence", c: 'Math Belot', s: 420, v: 109500, a: 1484, n: 4.86, su: ['conditions_existence'] },
    { id: 'l4NEpMsA2jc', t: 'Résoudre une équation contenant des fractions', c: 'Yvan Monka', s: 288, v: 620947, a: 9867, n: 4.93, su: ['equations_fractionnaires'] },
    { id: 'youUIZ-wsYk', t: 'Résoudre une équation du second degré', c: 'Yvan Monka', s: 354, v: 1736339, a: 29848, n: 4.94, su: ['second_degre'] },
    { id: 'WmxSplrcM7M', t: 'Manipuler une formule : isoler une grandeur', c: 'e-profs', s: 192, v: 48132, a: 941, n: 4.92, su: ['transformer_formule'] },
  ];
  /* Sujets disponibles. Un maillon ou une étape du guide renvoie vers un sujet ; sans entrée ici, aucune vidéo n'est proposée. */
  const SUJET_DE = {
    mole: 'mole', nomenclature: 'nomenclature', ponderation: 'ponderation', lecture_molaire: 'lecture_molaire', conversions: 'conversions', concentrations: 'concentrations', stoechiometrie: 'stoechiometrie',
    fractions: 'fractions', equations_1er: 'equations_1er', factorisation: 'factorisation', produit_nul: 'produit_nul', equations_factorisation: 'equations_factorisation', horner: 'horner',
    conditions_existence: 'conditions_existence', equations_fractionnaires: 'equations_fractionnaires', equations_2nd_degre_ce: 'second_degre', transformer_formule: 'transformer_formule',
    notation_scientifique: 'notation_scientifique', proportionnalite: 'proportionnalite',
    /* étapes du guide d'équations */
    ce: 'conditions_existence', denominateur_commun: 'equations_fractionnaires', sans_fraction: 'equations_fractionnaires', developper: 'developper', regrouper: 'equations_1er', isoler: 'equations_1er',
    ramener: 'equations_1er', technique: 'factorisation', factoriser: 'factorisation', delta: 'second_degre', solutions_delta: 'second_degre', nombre_solutions: 'second_degre', irrationnel: 'second_degre',
    racine: 'horner', assembler: 'horner', rejet: 'conditions_existence',
  };
  const sujetVideo = (id) => SUJET_DE[id] || null;
  const videosPour = (id) => { const s = SUJET_DE[id] || id; return VIDEOS.filter((v) => v.su.includes(s)).slice(0, 4); };
  /* « 5 min » : arrondi à la minute, jamais moins d'une minute. */
  const dureeTexte = (s) => `${Math.max(1, Math.round(s / 60))} min`;

  P.VIDEOS = VIDEOS; P.SUJET_DE = SUJET_DE; P.VIDEOS_VERIFIEES_LE = '2026-11-29';
  P.sujetVideo = sujetVideo; P.videosPour = videosPour; P.dureeVideo = dureeTexte;
})(globalThis);
