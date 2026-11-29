/* Guide d'équation : analyse l'équation tapée et prépare un parcours pas à pas. Logique pure, sans DOM. */
(function (G) {
  const P = (G.PPC = G.PPC || {});
  const { Poly } = P;
  const O = P.guideOutils;
  const { F, aff, uniq, ensTxt, etape, info, illisible, lireMembres, verifEnsemble, neg, valeur, produitTxt } = O;
  const ORDINAL = ['', '1er', '2e', '3e'];
  const REFUS_FACILE = "Je ne sais pas encore guider ce type d'équation. Essaie le 1er ou le 2e degré, avec ou sans fractions.";

  const deltaNonCarre = (q) => {
    const p = P.primitif(q); const d = p.coef(1).mul(p.coef(1)).sub(F(4).mul(p.coef(2)).mul(p.coef(0)));
    return d.n > 0 && P.carreParfait(d.n) === null;
  };
  const listeTxt = (vals) => vals.map((v) => aff(v)).join(' et ');
  const memeSens = (u, v) => O.memeEns(uniq(u), uniq(v));

  function planifier(texte) {
    let eq;
    try { eq = P.lireEquation(texte); } catch (e) { if (e instanceof P.ErreurLecture) return { ok: false, message: e.message }; throw e; }
    const gl = eq.g.rf; const gr = eq.d.rf; const e0 = P.joli(texte);

    /* valeurs interdites */
    const ces = []; const ceVals = [];
    for (const q of [...gl.ce, ...gr.ce]) {
      const f = P.factoriser(q);
      if (f.reste.deg() >= 3 || (f.reste.deg() === 2 && deltaNonCarre(f.reste))) return { ok: false, message: REFUS_FACILE };
      f.racines.forEach(({ r }) => { if (!ceVals.some((v) => v.eq(r))) ceVals.push(r); });
      ces.push({ poly: q, racines: f.racines.map((x) => x.r) });
    }
    const aFractions = gl.d.deg() > 0 || gr.d.deg() > 0;
    const D = aFractions ? P.lcm(gl.d, gr.d) : Poly.cst(F(1));
    const A = gl.n.mul(D.divmod(gl.d).q); const B = gr.n.mul(D.divmod(gr.d).q); const E = A.sub(B);
    if (E.deg() > 3) return { ok: false, message: REFUS_FACILE };
    const ceTri = uniq(ceVals);
    const etapes = []; let etat = e0; let candidats = []; let irr = null; let special = null;

    /* produit de facteurs du 1er degré égal à 0 */
    const zeroD = gr.n.estZero() && !aFractions; const zeroG = gl.n.estZero() && !aFractions;
    const cote = zeroD ? eq.g : zeroG ? eq.d : null;
    const facteurs = cote ? P.facteursProduit(cote.ast) : [];
    if (cote && facteurs.length >= 2 && facteurs.every((f) => P.versRF(f).n.deg() === 1)) {
      const rac = uniq(facteurs.map((f) => { const p = P.versRF(f).n; return p.coef(0).neg().div(p.coef(1)); }));
      etapes.push(etape({
        id: 'produit_nul', titre: 'Produit nul', etat, consigne: 'Un produit est nul si un facteur est nul. Donne les solutions S.', conseil: 'Écris chaque facteur égal à 0, puis résous chacun.',
        saisie: { type: 'ensemble' }, canon: ensTxt(rac),
        verifie: (rep) => verifEnsemble(rep, rac, (l) => {
          if (memeSens(l.vals, neg(rac))) return 'signe_racine_inverse';
          if (l.vals.length < rac.length && l.vals.every((v) => rac.some((w) => w.eq(v)))) return 'une_seule_solution';
          return 'autre';
        }),
        explication: [...facteurs.map((f) => { const p = P.versRF(f).n; return `${P.fmtPoly(p)} = 0 donne x = ${aff(p.coef(0).neg().div(p.coef(1)))}.`; }), `${ensTxt(rac)}.`], apres: ensTxt(rac),
      }));
      return fin({ type: 'Équation produit nul', etapes, candidats: rac, irr: null, ceTri: [], e0 });
    }

    /* conditions d'existence */
    if (ceTri.length) {
      etapes.push(etape({
        id: 'ce', titre: "Conditions d'existence", etat, consigne: 'Donne les valeurs interdites pour x : celles qui annulent un dénominateur.',
        conseil: 'Regarde sous chaque barre de fraction. Résous : dénominateur = 0.', saisie: { type: 'ensemble' },
        canon: `x ≠ ${ceTri.map(aff).join(' et x ≠ ')}`,
        verifie: (rep) => verifEnsemble(rep, ceTri, (l, att) => {
          if (l.vide) return 'CE_oubliee';
          if (memeSens(l.vals, neg(att.vals))) return 'CE_signe_inverse';
          if (l.vals.length < att.vals.length && l.vals.every((v) => att.vals.some((w) => w.eq(v)))) return 'une_seule_CE';
          return 'autre';
        }),
        explication: [...ces.filter((c) => c.racines.length).map((c) => `${P.fmtPoly(c.poly)} = 0 donne x = ${listeTxt(c.racines)}.`), `Valeurs interdites : x ≠ ${ceTri.map(aff).join(' et x ≠ ')}.`],
        apres: etat,
      }));
    }
    const equiv = (p) => (E.estZero() ? p.estZero() : p.prop(E) !== null);

    if (aFractions) {
      const Dtxt = (() => { const f = P.factoriser(D); return f.reste.deg() === 0 ? produitTxt(D, f) : P.fmtPoly(D); })();
      const dens = [gl.d, gr.d].filter((d) => d.deg() > 0).map((d) => `(${P.fmtPoly(d)})`);
      etapes.push(etape({
        id: 'denominateur_commun', titre: 'Dénominateur commun', etat, consigne: 'Quel est le plus petit dénominateur commun des fractions ?',
        conseil: 'Factorise chaque dénominateur. Garde chaque facteur une seule fois.', saisie: { type: 'expression' }, canon: Dtxt,
        verifie: (rep) => {
          let l;
          try { l = P.lirePoly(rep); } catch (err) { if (err instanceof P.ErreurLecture) return illisible(err.message); throw err; }
          return l.poly.prop(D) ? { ok: true } : { ok: false, code: 'denominateur_commun_faux' };
        },
        explication: [`Dénominateurs : ${[...new Set(dens)].join(' et ')}.`, `Le plus petit multiple commun est ${Dtxt}.`], apres: etat,
      }));
      etat = P.fmtEq(A, B);
      etapes.push(etape({
        id: 'sans_fraction', titre: 'Supprimer les fractions', etat: e0, consigne: `Multiplie chaque membre par ${Dtxt}. Écris l'équation sans fraction.`,
        conseil: 'Multiplie chaque terme, pas seulement les fractions. Simplifie chaque fraction.', saisie: { type: 'equation' }, canon: etat,
        verifie: (rep) => {
          const m = lireMembres(rep); if (m.err) return illisible(m.err);
          if (m.fractions) return { ok: false, code: 'fraction_restante' };
          return equiv(m.A.sub(m.B)) ? { ok: true } : { ok: false, code: 'equation_non_equivalente' };
        },
        explication: [`On multiplie chaque membre par ${Dtxt}.`, `Gauche : ${P.fmtRF(gl)} × ${Dtxt} = ${P.fmtPoly(A)}.`, `Droite : ${P.fmtRF(gr)} × ${Dtxt} = ${P.fmtPoly(B)}.`, `Équation sans fraction : ${etat}.`], apres: etat,
      }));
    } else if (!(P.estDeveloppe(eq.g.ast) && P.estDeveloppe(eq.d.ast))) {
      const cible = P.fmtEq(A, B);
      etapes.push(etape({
        id: 'developper', titre: 'Développer', etat, consigne: 'Développe chaque membre : supprime les parenthèses, sans déplacer de terme.',
        conseil: 'Distribue chaque facteur sur tous les termes de la parenthèse. Surveille les signes.', saisie: { type: 'equation' }, canon: cible,
        verifie: (rep) => {
          const m = lireMembres(rep); if (m.err) return illisible(m.err);
          if (m.fractions) return { ok: false, code: 'fraction_restante' };
          if (m.A.eq(A) && m.B.eq(B)) return m.dev ? { ok: true } : { ok: false, code: 'non_developpe' };
          if (equiv(m.A.sub(m.B))) return { ok: false, code: 'forme_non_demandee' };
          return { ok: false, code: 'developpement_faux', detail: m.A.eq(A) ? 'Le membre de droite est faux.' : m.B.eq(B) ? 'Le membre de gauche est faux.' : 'Les deux membres sont à revoir.' };
        },
        explication: [`Membre de gauche : ${P.fmtPoly(A)}.`, `Membre de droite : ${P.fmtPoly(B)}.`, `Équation développée : ${cible}.`], apres: cible,
      }));
      etat = cible;
    } else etat = P.fmtEq(A, B);

    if (E.estZero()) {
      etapes.push(info({ id: 'toujours_vraie', titre: 'Toujours vraie', etat, consigne: 'Les deux membres sont identiques.', conseil: 'Quand tout s\'annule, l\'équation est vraie pour tout x permis.', rappel: ['Une égalité toujours vraie n\'a pas une solution mais une infinité.'], affiche: 'Vraie pour tout x', explication: ['Les deux membres sont égaux, quelle que soit la valeur de x.', ceTri.length ? `S = ℝ sauf ${ceTri.map(aff).join(' et ')}.` : 'S = ℝ.'], apres: 'S = ℝ' }));
      special = { texte: ceTri.length ? `S = ℝ sauf ${ceTri.map(aff).join(' et ')}` : 'S = ℝ', toujours: true };
      return fin({ type: libelle(0, aFractions, ceTri), etapes, candidats: [], irr: null, ceTri, e0, special });
    }
    if (E.deg() === 0) {
      etapes.push(info({ id: 'impossible', titre: 'Impossible', etat, consigne: 'Les deux membres ne peuvent jamais être égaux.', conseil: 'Quand x disparaît et que l\'égalité est fausse, il n\'y a aucune solution.', rappel: ['Si x disparaît et que l\'égalité est fausse, il n\'y a aucune solution.'], affiche: 'S = ∅', explication: [`En regroupant, on obtient ${aff(E.coef(0))} = 0.`, 'C\'est faux, quelle que soit la valeur de x.', 'Il n\'y a aucune solution : S = ∅.'], apres: 'S = ∅' }));
      return fin({ type: libelle(0, aFractions, ceTri), etapes, candidats: [], irr: null, ceTri, e0 });
    }

    if (E.deg() === 1) {
      const k = A.coef(1).sub(B.coef(1)); const m = B.coef(0).sub(A.coef(0)); const kx = new Poly([F(0), k]);
      if (!(A.coef(0).estZero() && A.deg() === 1 && B.deg() <= 0)) {
        const cible = `${P.fmtPoly(kx)} = ${aff(m)}`;
        const kMal = A.coef(1).add(B.coef(1)); const mMal = B.coef(0).add(A.coef(0));
        etapes.push(etape({
          id: 'regrouper', titre: 'Regrouper', etat, consigne: 'Regroupe les termes en x à gauche et les nombres à droite.', conseil: 'Chaque terme qui change de côté change de signe.',
          saisie: { type: 'equation' }, canon: cible,
          verifie: (rep) => {
            const r = lireMembres(rep); if (r.err) return illisible(r.err);
            if (r.fractions) return { ok: false, code: 'fraction_restante' };
            if (!(r.A.coef(0).estZero() && r.A.deg() === 1 && r.B.deg() <= 0)) return { ok: false, code: 'forme_non_demandee' };
            const k2 = r.A.coef(1); const m2 = r.B.coef(0);
            if (k2.mul(m).eq(m2.mul(k))) return { ok: true };
            if (k2.mul(m).eq(m2.mul(kMal))) return { ok: false, code: 'x_mal_regroupes' };
            if (k2.mul(mMal).eq(m2.mul(k))) return { ok: false, code: 'signe_non_change' };
            return { ok: false, code: 'equation_non_equivalente' };
          },
          explication: ['Les termes en x passent à gauche, les nombres à droite.', 'Chaque terme qui change de côté change de signe.', `On obtient : ${cible}.`], apres: cible,
        }));
        etat = cible;
      }
      const v = m.div(k); const cand = [v];
      if (!k.eq(F(1))) {
        etapes.push(etape({
          id: 'isoler', titre: 'Isoler x', etat, consigne: `Divise les deux membres par ${aff(k)} pour isoler x.`, conseil: 'Divise par le nombre qui multiplie x. Simplifie la fraction.',
          saisie: { type: 'fraction' }, canon: `x = ${aff(v)}`,
          verifie: (rep) => {
            const r = valeur(rep); if (!r) return illisible('Écris un nombre ou une fraction, par exemple 3/4.');
            if (r.eq(v)) return { ok: true };
            if (!m.estZero() && r.eq(k.div(m))) return { ok: false, code: 'division_inversee' };
            if (r.eq(v.neg())) return { ok: false, code: 'signe_non_change' };
            if (r.eq(m) && !k.eq(F(1))) return { ok: false, code: 'coefficient_oublie' };
            return Math.abs(r.valeur() - v.valeur()) < 0.01 ? { ok: false, code: 'arrondi_au_lieu_de_fraction' } : { ok: false, code: 'autre' };
          },
          explication: [`On divise les deux membres par ${aff(k)}.`, `x = ${aff(m)} / ${aff(k)} = ${aff(v)}.`], apres: `x = ${aff(v)}`,
        }));
      }
      if (!etapes.length) etapes.push(info({ id: 'conclusion', titre: 'Conclusion', etat, consigne: "L'équation donne déjà la solution.", conseil: 'Écris la solution sous la forme S = {…}.', rappel: ['Une équation de la forme x = a a pour solution a.'], affiche: `x = ${aff(v)}`, explication: [`x = ${aff(v)}.`], apres: `x = ${aff(v)}` }));
      candidats = cand;
    } else {
      const Pn = P.primitif(E);
      if (!(B.estZero() && A.eq(Pn))) {
        const cible = `${P.fmtPoly(Pn)} = 0`;
        etapes.push(etape({
          id: 'ramener', titre: 'Tout du même côté', etat, consigne: 'Ramène tout du même côté pour obtenir … = 0. Simplifie avec des nombres entiers.',
          conseil: 'Passe chaque terme de droite à gauche en changeant son signe. Regroupe les termes semblables.', saisie: { type: 'equation' }, canon: cible,
          verifie: (rep) => {
            const r = lireMembres(rep); if (r.err) return illisible(r.err);
            if (r.fractions) return { ok: false, code: 'fraction_restante' };
            if (!r.B.estZero()) return { ok: false, code: 'forme_non_demandee' };
            if (!r.A.prop(E)) return r.A.prop(A.add(B)) ? { ok: false, code: 'signe_non_change' } : { ok: false, code: 'equation_non_equivalente' };
            return r.dev ? { ok: true } : { ok: false, code: 'non_developpe' };
          },
          explication: [`On passe tout à gauche : ${P.fmtPoly(A)} − (${P.fmtPoly(B)}) = 0.`, `On regroupe : ${P.fmtPoly(E)} = 0.`, ...(E.eq(Pn) ? [] : [`On simplifie : ${cible}.`])], apres: cible,
        }));
      }
      const sub = E.deg() === 2 ? P.guideDegres.planQuad(Pn) : P.guideDegres.planCubic(Pn);
      if (!sub) return { ok: false, message: "Cette équation du 3e degré n'a pas de racine entière simple : je ne sais pas encore la guider." };
      etapes.push(...sub.etapes); candidats = sub.candidats; irr = sub.irr;
    }
    return fin({ type: libelle(E.deg(), aFractions, ceTri), etapes, candidats, irr, ceTri, e0 });
  }

  const libelle = (deg, fr, ce) => `Équation ${deg ? `du ${ORDINAL[deg]} degré` : 'sans solution unique'}${fr ? ' avec fractions' : ''}${ce.length ? " et conditions d'existence" : ''}`;

  /* Dernière étape (comparaison avec les CE) et solution finale. */
  function fin({ type, etapes, candidats, irr, ceTri, e0, special }) {
    const garde = candidats.filter((c) => !ceTri.some((v) => v.eq(c)));
    if (ceTri.length && (candidats.length || irr)) {
      const rejetees = candidats.filter((c) => ceTri.some((v) => v.eq(c)));
      const base = { id: 'rejet', titre: 'Comparer avec les CE', etat: ensTxt(candidats) + (irr ? ` et ${irr.texte.join(' ; ')}` : ''), consigne: 'Compare chaque solution avec les CE. Donne l\'ensemble S final.', conseil: 'Une solution interdite est rejetée. Si aucune ne reste, S = ∅.',
        explication: [...candidats.map((c) => (ceTri.some((v) => v.eq(c)) ? `${aff(c)} est interdit : on la rejette.` : `${aff(c)} respecte les CE : on la garde.`)), `${ensTxt(garde)}.`], apres: ensTxt(garde) };
      if (irr) etapes.push(info({ ...base, affiche: `Les solutions avec √ ne sont pas interdites. ${rejetees.length ? 'On rejette ' + listeTxt(rejetees) + '.' : ''}` }));
      else {
        etapes.push(etape({ ...base, saisie: { type: 'ensemble' }, canon: ensTxt(garde),
          verifie: (rep) => verifEnsemble(rep, garde, (l) => {
            if (memeSens(l.vals, candidats) && rejetees.length) return 'solution_non_rejetee';
            if (rejetees.length && memeSens(l.vals, rejetees)) return 'rejet_mauvaise_racine';
            if (l.vide && garde.length) return 'rejet_abusif';
            return 'autre';
          }) }));
      }
    }
    const rat = uniq(garde);
    const texte = special ? special.texte : irr ? `S = {${[...rat.map(aff), ...irr.texte].join(' ; ')}}` : ensTxt(rat);
    return { ok: true, type, eq: e0, etapes, solution: { S: rat, irr: irr ? irr.texte : null, texte, toujours: !!(special && special.toujours) },
      resume: etapes.map((e) => e.titre) };
  }

  P.planifierEquation = planifier;
})(globalThis);
