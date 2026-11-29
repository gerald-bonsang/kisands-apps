/* Guide d'équation : sous-plans du 2e et du 3e degré (factorisation, discriminant, Horner). */
(function (G) {
  const P = (G.PPC = G.PPC || {});
  const { Poly } = P;
  const O = P.guideOutils;
  const { F, aff, uniq, ensTxt, etape, info, illisible, verifEnsemble, neg, valeur, produitTxt, lireEntiers, horner } = O;

  const TECH = [['facteur', 'Mettre x en facteur'], ['carres', 'Différence de carrés'], ['carre_parfait', 'Carré parfait'], ['trinome', 'Somme et produit'], ['delta', 'Discriminant Δ']];
  const nomTech = (id) => TECH.find((t) => t[0] === id)[1];
  const lit = (rep) => { const r = valeur(rep); return r; };

  function typeTechnique(a, b, c, delta) {
    if (c.estZero()) return 'facteur';
    if (b.estZero()) { const r = P.racineFrac(c.neg().div(a)); return r && !r.estZero() ? 'carres' : 'delta'; }
    if (delta.estZero()) return 'carre_parfait';
    if (delta.n > 0 && P.carreParfait(delta.n) !== null) return a.eq(F(1)) ? 'trinome' : 'delta';
    return 'delta';
  }
  const codesEns = (att, zeroPerdu) => (l) => {
    if (l.vide) return 'autre';
    if (O.memeEns(O.uniq(l.vals), O.uniq(neg(att.vals)))) return 'signe_racine_inverse';
    if (zeroPerdu && att.vals.some((v) => v.estZero()) && !l.vals.some((v) => v.estZero())) return 'solution_zero_perdue';
    if (l.vals.length < att.vals.length && l.vals.every((v) => att.vals.some((w) => w.eq(v)))) return 'une_seule_solution';
    if (O.memeEns(O.uniq(l.vals), O.uniq(att.vals.map((v) => v.mul(F(2)))))) return 'denominateur_2a_oublie';
    return 'autre';
  };
  const racinesRadicaux = (a, b, delta) => {
    const bn = aff(b.neg()); const d = a.mul(F(2)).n; const s = Math.sqrt(delta.n);
    const approx = [(-b.n - s) / d, (-b.n + s) / d];
    return { texte: [`(${bn} − √${delta.n})/${d}`, `(${bn} + √${delta.n})/${d}`], approx: approx.map((v) => P.fmtDec(v, 2)) };
  };

  /* Polynôme primitif du 2e degré : renvoie les étapes, les solutions rationnelles et les solutions irrationnelles éventuelles. */
  function planQuad(Pn) {
    const a = Pn.coef(2); const b = Pn.coef(1); const c = Pn.coef(0);
    const delta = b.mul(b).sub(F(4).mul(a).mul(c));
    const fa = P.factoriser(Pn); const rac = uniq(fa.racines.map((x) => x.r));
    const tech = typeTechnique(a, b, c, delta); const eq0 = `${P.fmtPoly(Pn)} = 0`; const etapes = [];
    const completes = fa.reste.deg() === 0;
    const raisons = {
      facteur: ["Il n'y a pas de terme constant.", `x est un facteur commun : ${P.fmtPoly(Pn)} = x(${P.fmtPoly(Poly.de(b.n, a.n))}).`],
      carres: ["Il n'y a pas de terme en x.", `${aff(c.neg().div(a))} est un carré : c'est le carré de ${P.racineFrac(c.neg().div(a)) ? aff(P.racineFrac(c.neg().div(a))) : '?'}.`],
      carre_parfait: ['Δ vaut 0 : le polynôme est un carré parfait.', 'Il se factorise en a(x − r)².'],
      trinome: ['Le coefficient de x² vaut 1 et les racines sont entières.', `On cherche deux nombres de somme ${aff(b.neg())} et de produit ${aff(c)}.`],
      delta: ["Aucune technique rapide ne convient ici.", 'On utilise le discriminant Δ = b² − 4ac.'],
    };
    etapes.push(etape({
      id: 'technique', titre: 'Choisir la technique', etat: eq0, consigne: 'Quelle technique choisis-tu pour résoudre cette équation ?',
      conseil: 'Regarde la forme : terme constant nul ? terme en x nul ? carré parfait ?', saisie: { type: 'choix', options: TECH.map(([id, texte]) => ({ id, texte })) },
      canon: tech, affiche: nomTech(tech),
      verifie: (rep) => {
        if (rep === tech) return { ok: true };
        if (rep === 'delta') return { ok: true, note: `Le discriminant marche toujours. Ici, « ${nomTech(tech)} » est plus rapide : on la suit.` };
        return { ok: false, code: 'technique_inadaptee' };
      },
      explication: [...raisons[tech], `On choisit donc : ${nomTech(tech)}.`], apres: eq0,
    }));
    let irr = null;
    if (tech !== 'delta') {
      const prod = b.estZero() && c.estZero() ? 'x × x' : tech === 'facteur' ? `x(${P.fmtPoly(Poly.de(b.n, a.n))})` : produitTxt(Pn, fa);
      etapes.push(etape({
        id: 'factoriser', titre: 'Factoriser', etat: eq0, consigne: 'Écris le premier membre sous forme de produit de facteurs.',
        conseil: tech === 'facteur' ? 'Quel facteur apparaît dans tous les termes ?' : tech === 'carres' ? 'Pense à a² − b² = (a − b)(a + b).' : tech === 'carre_parfait' ? 'Pense à (a ± b)² : écris-le avec un exposant.' : 'Cherche deux nombres de somme b et de produit c.',
        saisie: { type: 'expression' }, canon: prod,
        verifie: (rep) => {
          let l;
          try { l = P.lirePoly(String(rep).split('=')[0]); } catch (e) { if (e instanceof P.ErreurLecture) return illisible(e.message); throw e; }
          if (!l.poly.prop(Pn)) return { ok: false, code: 'factorisation_fausse' };
          return P.facteursProduit(l.ast).length < 2 ? { ok: false, code: 'non_factorise' } : { ok: true };
        },
        explication: [`${P.fmtPoly(Pn)} = ${prod}.`, 'Pour vérifier, développe le produit : tu retrouves le polynôme.'], apres: `${prod} = 0`,
      }));
      const att = { vals: rac };
      etapes.push(etape({
        id: 'produit_nul', titre: 'Produit nul', etat: `${prod} = 0`, consigne: 'Un produit est nul si un facteur est nul. Donne les solutions S.',
        conseil: 'Écris chaque facteur égal à 0, puis résous chacun.', saisie: { type: 'ensemble' }, canon: ensTxt(rac),
        verifie: (rep) => verifEnsemble(rep, rac, (l) => codesEns(att, tech === 'facteur')(l)),
        explication: [...rac.map((r) => `${r.estZero() ? 'x' : P.fmtPoly(O.lin(r))} = 0 donne x = ${aff(r)}.`), `${ensTxt(rac)}.`], apres: ensTxt(rac),
      }));
    } else {
      etapes.push(etape({
        id: 'delta', titre: 'Calculer Δ', etat: eq0, consigne: `Ici a = ${aff(a)}, b = ${aff(b)}, c = ${aff(c)}. Calcule Δ = b² − 4ac.`,
        conseil: 'Calcule b², puis 4 × a × c, puis soustrais.', saisie: { type: 'nombre' }, canon: aff(delta), indices: {},
        verifie: (rep) => { const v = lit(rep); if (!v) return illisible('Écris un nombre, par exemple 25.'); return v.eq(delta) ? { ok: true } : { ok: false, code: 'delta_mal_calcule' }; },
        explication: [`b² = ${aff(b.mul(b))}.`, `4ac = 4 × ${aff(a)} × ${aff(c)} = ${aff(F(4).mul(a).mul(c))}.`, `Δ = ${aff(b.mul(b))} − (${aff(F(4).mul(a).mul(c))}) = ${aff(delta)}.`], apres: `Δ = ${aff(delta)}`,
      }));
      if (delta.n < 0) {
        etapes.push(etape({
          id: 'nombre_solutions', titre: 'Nombre de solutions', etat: `Δ = ${aff(delta)}`, consigne: 'Combien cette équation a-t-elle de solutions réelles ?',
          conseil: 'Regarde le signe de Δ.', saisie: { type: 'choix', options: [{ id: '0', texte: 'Aucune' }, { id: '1', texte: 'Une' }, { id: '2', texte: 'Deux' }] }, canon: '0', affiche: 'Aucune',
          verifie: (rep) => (rep === '0' ? { ok: true } : { ok: false, code: 'nombre_solutions_faux' }),
          explication: [`Δ = ${aff(delta)} est négatif.`, 'On ne peut pas prendre la racine carrée d\'un nombre négatif.', 'Il n\'y a aucune solution réelle : S = ∅.'], apres: 'S = ∅',
        }));
      } else if (completes && rac.length) {
        const att = { vals: rac }; const rd = P.carreParfait(delta.n);
        etapes.push(etape({
          id: 'solutions_delta', titre: 'Solutions avec Δ', etat: `Δ = ${aff(delta)}`, consigne: `Δ > 0 : donne les deux solutions avec x = (−b ± √Δ) / 2a. Écris S.`,
          conseil: `√${aff(delta)} = ${rd}. Puis divise par 2a = ${aff(a.mul(F(2)))}.`, saisie: { type: 'ensemble' }, canon: ensTxt(rac),
          verifie: (rep) => verifEnsemble(rep, rac, (l) => codesEns(att, false)(l)),
          explication: [`√Δ = ${rd}.`, `x₁ = (${aff(b.neg())} − ${rd}) / ${aff(a.mul(F(2)))} = ${aff(rac[0])}.`, `x₂ = (${aff(b.neg())} + ${rd}) / ${aff(a.mul(F(2)))} = ${aff(rac[rac.length - 1])}.`, `${ensTxt(rac)}.`], apres: ensTxt(rac),
        }));
      } else {
        irr = racinesRadicaux(a, b, delta);
        etapes.push(info({
          id: 'irrationnel', titre: 'Solutions avec une racine', etat: `Δ = ${aff(delta)}`, consigne: `Δ = ${aff(delta)} n'est pas un carré parfait.`, rappel: P.guideOutils.RAPPELS.solutions_delta,
          conseil: 'Les solutions gardent le signe √ : on ne peut pas les écrire en fraction.', affiche: `x = ${irr.texte[0]} ou x = ${irr.texte[1]}`,
          explication: [`√${aff(delta)} n'est pas un nombre entier.`, `x₁ = ${irr.texte[0]} ≈ ${irr.approx[0]}.`, `x₂ = ${irr.texte[1]} ≈ ${irr.approx[1]}.`], apres: `S = {${irr.texte.join(' ; ')}}`,
        }));
      }
    }
    return { etapes, candidats: rac, irr, aucune: !rac.length && !irr };
  }

  /* Polynôme primitif du 3e degré avec au moins une racine entière. Renvoie null sinon. */
  function planCubic(Pn) {
    const fa = P.factoriser(Pn); const entiers = fa.racines.filter((x) => x.r.estEntier()).map((x) => x.r);
    if (!entiers.length) return null;
    const rs = entiers.slice().sort((x, y) => Math.abs(x.n) - Math.abs(y.n) || x.n - y.n)[0]; const r = rs.n;
    const cs = [Pn.coef(3).n, Pn.coef(2).n, Pn.coef(1).n, Pn.coef(0).n];
    const h = horner(cs, r); const q = new Poly([...h.quotient].reverse().map((v) => F(v))); const qp = P.primitif(q);
    const a0 = Math.abs(cs[3]); const divs = a0 === 0 ? [] : P.diviseurs(a0);
    const liste = a0 === 0 ? 'le terme constant vaut 0 : essaie r = 0' : `les diviseurs de ${a0} : ${divs.map((d) => `±${d}`).join(', ')}`;
    const eq0 = `${P.fmtPoly(Pn)} = 0`; const etapes = [];
    etapes.push(etape({
      id: 'racine', titre: 'Trouver une racine', etat: eq0, consigne: 'Trouve une racine entière r de P : un nombre r tel que P(r) = 0.', conseil: `Teste ${liste}.`,
      saisie: { type: 'nombre' }, canon: aff(rs), affiche: `r = ${aff(rs)}`,
      verifie: (rep) => {
        const v = lit(rep); if (!v) return illisible('Écris un nombre entier, par exemple 2 ou −3.');
        if (!v.estEntier()) return { ok: false, code: 'racine_non_entiere' };
        if (!Pn.eval(v).estZero()) return { ok: false, code: 'candidat_non_verifie' };
        return v.eq(rs) ? { ok: true } : { ok: true, note: `Bonne racine. On continue avec ${aff(rs)} pour suivre le même chemin.` };
      },
      explication: [`On teste ${liste}.`, `P(${aff(rs)}) = 0 : le calcul le confirme.`, `${aff(rs)} est donc une racine de P.`], apres: `r = ${aff(rs)}`,
    }));
    const fausse1 = horner(cs, -r).quotient; const fausse2 = [cs[0], cs[1] + r * cs[0], cs[2] + r * cs[1]];
    const g = (c) => (c < 0 ? `(${aff(F(c))})` : String(c));
    const lignes = [`On recopie le premier coefficient : ${cs[0]}.`];
    for (let k = 1; k < cs.length; k++) lignes.push(`${aff(F(cs[k]))} + ${g(r)} × ${g(h.grille[k - 1])} = ${aff(F(h.grille[k]))}.`);
    lignes.push(`Le reste vaut ${h.reste}. Quotient : ${h.quotient.map((v) => aff(F(v))).join(', ')}.`);
    const attendu = h.quotient;
    etapes.push(etape({
      id: 'horner', titre: 'Horner', etat: `r = ${aff(rs)}`, consigne: `Avec Horner, donne les coefficients du quotient de P(x) par (x ${r < 0 ? '+' : '−'} ${Math.abs(r)}). Sépare-les par des virgules.`,
      conseil: 'Recopie le premier coefficient. Chaque case suivante = coefficient + r × case précédente du résultat.', saisie: { type: 'entiers' }, canon: attendu.join(', '), affiche: attendu.map((v) => aff(F(v))).join(', '),
      verifie: (rep) => {
        const v = lireEntiers(rep); if (!v) return illisible('Écris des nombres entiers séparés par des virgules.');
        const egal = (x, y) => x.length === y.length && x.every((n, i) => n === y[i]);
        if (egal(v, attendu)) return { ok: true };
        if (egal(v, fausse1)) return { ok: false, code: 'horner_mauvais_signe' };
        if (egal(v, fausse2)) return { ok: false, code: 'horner_somme_mal_faite' };
        if (egal(v, [...attendu, 0])) return { ok: false, code: 'reste_inclus' };
        return { ok: false, code: 'autre' };
      },
      explication: lignes, apres: `P(x) = (x ${r < 0 ? '+' : '−'} ${Math.abs(r)})(${P.fmtPoly(q)})`,
    }));
    const sub = planQuad(qp);
    const tous = uniq([rs, ...sub.candidats]);
    etapes.push(...sub.etapes);
    if (sub.irr) {
      etapes.push(info({ id: 'assembler', titre: 'Rassembler les solutions', etat: `P(x) = 0`, consigne: 'Rassemble toutes les solutions de P(x) = 0.', conseil: 'Ajoute la racine r aux solutions du quotient.',
        affiche: `S = {${[aff(rs), ...sub.irr.texte].join(' ; ')}}`, explication: [`Les solutions sont r = ${aff(rs)} et celles du quotient.`], apres: 'fin' }));
    } else {
      etapes.push(etape({
        id: 'assembler', titre: 'Rassembler les solutions', etat: 'P(x) = 0', consigne: 'Donne toutes les solutions de P(x) = 0 : la racine r et celles du quotient.',
        conseil: 'Ajoute la racine r aux solutions du quotient.', saisie: { type: 'ensemble' }, canon: ensTxt(tous),
        verifie: (rep) => verifEnsemble(rep, tous, (l) => { const sansR = tous.filter((v) => !v.eq(rs)); return O.memeEns(O.uniq(l.vals), O.uniq(sansR)) ? 'racine_de_depart_oubliee' : 'autre'; }),
        explication: [`Les solutions sont r = ${aff(rs)} et celles du quotient.`, `${ensTxt(tous)}.`], apres: ensTxt(tous),
      }));
    }
    return { etapes, candidats: tous, irr: sub.irr, aucune: false };
  }

  Object.assign(P, { guideDegres: { planQuad, planCubic } });
})(globalThis);
