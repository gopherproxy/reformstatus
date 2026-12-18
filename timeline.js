/*
 * Datologik for reformstatus-siden.
 * Ligger i sin egen fil, så den kan unit-testes i Node og samtidig bruges i browseren.
 */
(function (root) {
  'use strict';

  const DAY = 864e5;

  // exact: true betyder, at datoen er en præcis frist (vis "om N dage").
  // Uden exact er datoen et skøn for en periode (fx "Maj 2027").
  const MILESTONES = [
    { d: 'Aug. 2026', iso: '2026-08-19', t: 'Kick-off', x: 'Kick-off for udviklingsgrupperne. Arbejdet med de nye og reviderede uddannelser går i gang.' },
    { d: 'Nov. 2026', iso: '2026-11-30', t: 'Landskabet foreligger', x: 'Det samlede uddannelses- og udbudslandskab foreligger: hvilke uddannelser der findes, og hvor de udbydes.' },
    { d: '1. dec. 2026', iso: '2026-12-01', exact: true, t: 'Reformdag i Kolding', x: 'Udviklingsgrupperne drøftede navne, erhvervssigte og fagområder med aftagere og interessenter.' },
    { d: '14. jan. 2027', iso: '2027-01-14', exact: true, t: 'Første udkast til ansøgning', x: 'Udviklingsgrupperne melder første udkast til ansøgning om nye uddannelser ind til koordinationsgruppen.' },
    { d: '5. mar. 2027', iso: '2027-03-05', exact: true, t: 'Endeligt udkast', x: 'Endeligt udkast til ansøgningen meldes ind til koordinationsgruppens møde.' },
    { d: 'Maj 2027', iso: '2027-05-31', t: 'Ansøgning til styrelsen', x: 'Institutionerne sender ansøgninger om nye uddannelser til Uddannelses- og Forskningsstyrelsen.' },
    { d: 'Efterår 2027', iso: '2027-11-30', t: 'Studieordninger', x: 'Nationale og lokale studieordninger skrives og godkendes foreløbigt. Her kommer jeres faglighed i spil.' },
    { d: 'Sep. 2028', iso: '2028-09-01', t: 'Opstart', x: 'Nye og reviderede uddannelser starter. Top-up-uddannelserne kører ud.' }
  ];

  function startOfDay(date) {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    return d;
  }

  // Hele kalenderdage fra "now" til iso-datoen i lokal tid.
  // Math.round udjævner døgn på 23 og 25 timer ved skift til og fra sommertid.
  function daysUntil(iso, now) {
    return Math.round((new Date(iso + 'T00:00:00') - startOfDay(now)) / DAY);
  }

  function dage(n) {
    return n === 1 ? '1 dag' : n + ' dage';
  }

  // Giver hver milepæl en tilstand (past, next, future) og en etiket til tidslinjen.
  function milestoneStates(list, now) {
    const days = list.map(m => daysUntil(m.iso, now));
    const next = days.findIndex(n => n >= 0);
    return list.map((m, i) => {
      const n = days[i];
      const state = next === -1 || i < next ? 'past' : i === next ? 'next' : 'future';
      let tag;
      if (state === 'past') tag = 'Afholdt';
      else if (m.exact && n === 0) tag = 'I dag';
      else if (state === 'next') tag = m.exact ? 'Næste · om ' + dage(n) : 'Næste';
      else tag = m.exact ? 'om ' + dage(n) : 'Kommer';
      return Object.assign({}, m, { days: n, state: state, tag: tag });
    });
  }

  // Indeks for den milepæl, der skal vises først: den næste, ellers den sidste.
  function focusIndex(states) {
    const i = states.findIndex(s => s.state === 'next');
    return i === -1 ? states.length - 1 : i;
  }

  const api = { MILESTONES, daysUntil, milestoneStates, focusIndex };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.ReformTime = api;
})(typeof self !== 'undefined' ? self : this);
