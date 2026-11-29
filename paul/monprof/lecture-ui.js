/* Envoi de l'extrait encadré (jamais la photo entière) au petit serveur de lecture, et retour de l'équation proposée. */
(function () {
  'use strict';
  const P = globalThis.PPC;
  const ui = P.ui;
  if (!ui || !P.lectureOutils) return;
  const DELAI_MS = 25000;
  const adresse = () => (P.LECTURE && typeof P.LECTURE.url === 'string' ? P.LECTURE.url : '');

  /* Renvoie une promesse { texte } ou { refus }. Ne rejette jamais. */
  async function lire(extraitDataUrl) {
    const image = P.lectureOutils.base64Jpeg(extraitDataUrl);
    if (!image || !adresse()) return { refus: "Je n'ai pas pu lire ta photo. Tape l'équation avec le clavier." };
    const arret = new AbortController(); const minuteur = setTimeout(() => arret.abort(), DELAI_MS);
    try {
      const rep = await fetch(adresse(), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ image }), signal: arret.signal, credentials: 'omit', referrerPolicy: 'no-referrer' });
      if (rep.status === 429) return { refus: "Beaucoup de photos en ce moment. Tape l'équation avec le clavier." };
      if (!rep.ok) return { refus: "La lecture ne répond pas. Tape l'équation avec le clavier." };
      const corps = await rep.json();
      return P.lectureOutils.controler(corps && corps.equation);
    } catch (err) {
      return { refus: "La lecture a échoué. Tape l'équation avec le clavier." };
    } finally { clearTimeout(minuteur); }
  }

  ui.lecture = { disponible: () => adresse() !== '', lire };
})();
