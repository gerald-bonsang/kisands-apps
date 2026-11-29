/* Rappel quotidien : ajoute au Calendrier du téléphone un événement qui revient chaque jour, avec une alerte. */
(function () {
  'use strict';
  const P = globalThis.PPC;
  const ui = P.ui;
  if (!ui || !P.rappelOutils) return;
  const { h, bouton, montrer } = ui;
  const O = P.rappelOutils;

  function telecharger(nom, texte) {
    const lien = h('a', { href: URL.createObjectURL(new Blob([texte], { type: 'text/calendar;charset=utf-8' })), download: nom });
    document.body.append(lien); lien.click(); lien.remove();
    setTimeout(() => URL.revokeObjectURL(lien.href), 15000);
  }

  function ecranRappel() {
    const message = h('div', { class: 'retour', hidden: true, 'aria-live': 'polite' });
    const heure = h('input', { type: 'time', value: '17:30', class: 'saisie', 'aria-label': 'Heure du rappel' });
    const choix = (valeur, texte, coche) => h('label', { class: 'option' }, h('input', { type: 'radio', name: 'jours', value: valeur, checked: coche }), ` ${texte}`);
    const options = h('div', { class: 'options' }, choix('tous', 'Tous les jours', true), choix('semaine', 'Du lundi au vendredi', false));
    const ajouter = () => {
      const t = O.lireHeure(heure.value);
      if (!t) { message.hidden = false; message.className = 'retour ko'; message.textContent = "Choisis d'abord une heure."; return; }
      const jours = options.querySelector('input:checked').value;
      telecharger('rappel-mon-prof.ics', O.fabriquerICS({ ...t, jours, url: `${location.origin}${location.pathname}` }));
      message.hidden = false; message.className = 'retour ok';
      message.textContent = "Ton téléphone va te proposer d'ajouter l'événement. Accepte-le : tu recevras une notification à l'heure choisie. Rien ne s'ouvre ? Ouvre cette page dans Safari et réessaie.";
    };
    montrer(
      h('div', { class: 'entete' }, h('span', { class: 'doux' }, 'Rappel quotidien'), bouton('Retour', ui.accueil, 'petit')),
      h('h1', {}, 'Me rappeler de travailler'),
      h('div', { class: 'carte' },
        h('p', {}, 'Ton téléphone te prévient chaque jour qu\'il est temps de faire ta séance de 15 minutes.'),
        h('div', { class: 'unite' }, 'À quelle heure ?'), heure,
        h('div', { class: 'unite', style: 'margin-top:14px' }, 'Quels jours ?'), options,
        h('div', { style: 'height:14px' }), bouton('Ajouter à mon calendrier', ajouter, 'primaire'), message,
        h('p', { class: 'doux', style: 'margin-top:12px' }, 'La notification vient de ton application Calendrier. Tu peux la changer ou la supprimer là-bas quand tu veux.')));
  }

  ui.rappel = ecranRappel;
})();
