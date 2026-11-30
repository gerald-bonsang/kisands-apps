/* Envoi du rapport au parent, après une séance ou un parcours du guide.
   L'envoi ne bloque jamais Paul : s'il échoue, le prochain message contient de toute façon le résumé complet. */
(function () {
  'use strict';
  const P = globalThis.PPC;
  const ui = P.ui;
  if (!ui || !P.rapportOutils) return;
  const adresse = () => (P.RAPPORT && typeof P.RAPPORT.url === 'string' ? P.RAPPORT.url : '');

  function envoyer(entree) {
    const url = adresse();
    if (!url) return;
    const message = P.rapportOutils.fabriquer({ ...entree, resume: ui.resume ? ui.resume() : [], bilan: ui.bilanDetail ? ui.bilanDetail() : null });
    if (!message) return;
    try {
      fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(message), keepalive: true, credentials: 'omit', referrerPolicy: 'no-referrer' })
        .catch(() => { /* hors ligne ou serveur éteint : Paul continue, le prochain résumé rattrape */ });
    } catch (err) { /* même règle : jamais bloquant */ }
  }

  ui.rapport = { actif: () => adresse() !== '', envoyer };
})();
