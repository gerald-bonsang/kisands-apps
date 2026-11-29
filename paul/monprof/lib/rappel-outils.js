/* Rappel quotidien : fabrique un fichier calendrier (.ics) que l'iPhone ajoute à son Calendrier, avec une alerte chaque jour. */
(function (G) {
  const P = (G.PPC = G.PPC || {});
  const CRLF = '\r\n';
  const JOURS = { tous: 'FREQ=DAILY', semaine: 'FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR' };
  const z = (n) => String(n).padStart(2, '0');

  const echapper = (t) => String(t).replace(/\\/g, '\\\\').replace(/;/g, '\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
  /* Une ligne du fichier fait 75 octets au plus : la suite commence par une espace. */
  function plier(ligne) {
    const enc = new TextEncoder(); const morceaux = []; let cur = ''; let n = 0;
    for (const c of ligne) {
      const o = enc.encode(c).length;
      if (n + o > (morceaux.length ? 74 : 75)) { morceaux.push(cur); cur = ''; n = 0; }
      cur += c; n += o;
    }
    morceaux.push(cur);
    return morceaux.map((m, i) => (i ? ` ${m}` : m)).join(CRLF);
  }
  const horodatageUTC = (d) => `${d.getUTCFullYear()}${z(d.getUTCMonth() + 1)}${z(d.getUTCDate())}T${z(d.getUTCHours())}${z(d.getUTCMinutes())}${z(d.getUTCSeconds())}Z`;
  /* Premier jour du rappel : aujourd'hui, ou le prochain jour de semaine si on ne rappelle que du lundi au vendredi. */
  function premierJour(maintenant, jours) {
    const d = new Date(maintenant.getFullYear(), maintenant.getMonth(), maintenant.getDate());
    if (jours === 'semaine') while (d.getDay() === 0 || d.getDay() === 6) d.setDate(d.getDate() + 1);
    return d;
  }

  /* heure, minute : heure locale ; jours : 'tous' ou 'semaine'. */
  function fabriquerICS({ heure = 17, minute = 30, jours = 'tous', url = '', maintenant = new Date() } = {}) {
    if (!JOURS[jours]) throw new Error('Choix de jours inconnu.');
    if (!Number.isInteger(heure) || heure < 0 || heure > 23 || !Number.isInteger(minute) || minute < 0 || minute > 59) throw new Error('Heure invalide.');
    const d = premierJour(maintenant, jours);
    const debut = `${d.getFullYear()}${z(d.getMonth() + 1)}${z(d.getDate())}T${z(heure)}${z(minute)}00`;
    const lignes = [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//KIS and S//Mon prof//FR', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
      'BEGIN:VEVENT', `UID:rappel-mon-prof-${jours}@apps.kisands.be`, `DTSTAMP:${horodatageUTC(maintenant)}`, `DTSTART:${debut}`, 'DURATION:PT15M', `RRULE:${JOURS[jours]}`,
      `SUMMARY:${echapper('Mon prof : 15 minutes de cours')}`, `DESCRIPTION:${echapper("Ouvre l'application et fais ta séance du jour.")}`,
      ...(url ? [`URL:${url}`] : []),
      'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${echapper("Mon prof : c'est l'heure de travailler ton cours.")}`, 'TRIGGER:PT0M', 'END:VALARM',
      'END:VEVENT', 'END:VCALENDAR',
    ];
    return lignes.map(plier).join(CRLF) + CRLF;
  }
  /* « 17:30 » vers { heure, minute }, sinon null. */
  function lireHeure(texte) {
    const m = /^(\d{1,2}):(\d{2})$/.exec(String(texte || '').trim());
    if (!m) return null;
    const heure = +m[1]; const minute = +m[2];
    return heure <= 23 && minute <= 59 ? { heure, minute } : null;
  }

  P.rappelOutils = { fabriquerICS, lireHeure, plier, echapper, JOURS };
})(globalThis);
