/* Fractions exactes (entiers) : toute réponse de maths est calculée sans arrondi. */
(function (G) {
  const P = (G.PPC = G.PPC || {});
  const pgcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };

  class Frac {
    constructor(n, d = 1) {
      if (!Number.isInteger(n) || !Number.isInteger(d) || d === 0) throw new Error('Fraction invalide');
      if (d < 0) { n = -n; d = -d; }
      const g = pgcd(n, d) || 1;
      this.n = n / g; this.d = d / g;
    }
    add(o) { return new Frac(this.n * o.d + o.n * this.d, this.d * o.d); }
    sub(o) { return new Frac(this.n * o.d - o.n * this.d, this.d * o.d); }
    mul(o) { return new Frac(this.n * o.n, this.d * o.d); }
    div(o) { return new Frac(this.n * o.d, this.d * o.n); }
    neg() { return new Frac(-this.n, this.d); }
    eq(o) { return this.n === o.n && this.d === o.d; }
    estZero() { return this.n === 0; }
    estEntier() { return this.d === 1; }
    valeur() { return this.n / this.d; }
    toString() { return this.d === 1 ? String(this.n) : `${this.n}/${this.d}`; }
    /* Affichage avec vrai signe moins. */
    affiche() { return this.toString().replace('-', '−'); }
    static de(n) { return new Frac(n, 1); }
    /* Lit 3/4 ; -3/4 ; 0,75 ; 2 ; (-3)/4. Renvoie {frac, reduite} ou null. */
    static lire(brut) {
      let s = P.nettoyerSaisie(brut).replace(/\s+/g, '').replace(/,/g, '.');
      s = s.replace(/[()]/g, '');
      let m;
      if ((m = s.match(/^([+-]?\d+)\/([+-]?\d+)$/))) {
        const n = +m[1]; const d = +m[2];
        if (!d) return null;
        return { frac: new Frac(n, d), reduite: pgcd(n, d) === 1 && d > 0 };
      }
      if ((m = s.match(/^([+-]?)(\d*)\.?(\d*)$/)) && (m[2] || m[3])) {
        const dec = m[3] || '';
        const n = parseInt((m[2] || '0') + dec, 10) * (m[1] === '-' ? -1 : 1);
        return { frac: new Frac(n, Math.pow(10, dec.length)), reduite: true };
      }
      return null;
    }
  }
  /* Lit un ensemble : S={3}, {3 ; -2}, 3 et -2, x = 3 ou x = -2, ∅, vide, aucune. */
  function lireEnsemble(brut) {
    const t = P.normTexte(P.nettoyerSaisie(brut));
    if (!t) return null;
    if (/∅|vide|aucun|pas de solution|\{\s*\}|impossible/.test(t)) return { vide: true, vals: [] };
    const jetons = t.replace(/\s+/g, '').replace(/,(?=\D)/g, ';').match(/[+-]?\d+(?:[.,]\d+)?(?:\/[+-]?\d+)?/g);
    if (!jetons) return null;
    const vals = [];
    for (const j of jetons) { const r = Frac.lire(j); if (!r) return null; vals.push(r.frac); }
    vals.sort((a, b) => a.valeur() - b.valeur());
    return { vide: false, vals: vals.filter((v, i) => i === 0 || !v.eq(vals[i - 1])) };
  }
  const ensembleEgal = (a, b) => a.vide === b.vide && a.vals.length === b.vals.length && a.vals.every((v, i) => v.eq(b.vals[i]));
  const ecrireEnsemble = (vals) => (vals.length ? `S = {${vals.map((v) => v.affiche()).join(' ; ')}}` : 'S = ∅');
  P.Frac = Frac;
  Object.assign(P, { lireEnsemble, ensembleEgal, ecrireEnsemble });
})(globalThis);
