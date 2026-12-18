// Unit-tests for datologikken. Køres med Node's indbyggede testrunner: npm run test:unit
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { MILESTONES, daysUntil, milestoneStates, focusIndex } = require('../../timeline.js');

// Lokal tid, så testene følger samme kalender som browseren.
const at = (y, m, d, h = 12) => new Date(y, m - 1, d, h);
const byIso = (states, iso) => states.find(s => s.iso === iso);

test('daysUntil tæller hele kalenderdage', () => {
  assert.equal(daysUntil('2027-01-14', at(2026, 12, 18)), 27);
  assert.equal(daysUntil('2027-01-14', at(2027, 1, 13)), 1);
  assert.equal(daysUntil('2027-01-14', at(2027, 1, 14)), 0);
  assert.equal(daysUntil('2027-01-14', at(2027, 1, 15)), -1);
});

test('daysUntil er ligeglad med klokkeslættet', () => {
  assert.equal(daysUntil('2027-01-14', at(2027, 1, 13, 0)), 1);
  assert.equal(daysUntil('2027-01-14', at(2027, 1, 13, 23)), 1);
});

test('daysUntil holder over skift til og fra sommertid', () => {
  // Kræver dansk tidszone for at ramme skiftene; se TZ i package-scriptet og CI.
  assert.equal(daysUntil('2027-03-29', at(2027, 3, 27)), 2);
  assert.equal(daysUntil('2027-11-01', at(2027, 10, 30)), 2);
});

test('milepælene står i kronologisk rækkefølge', () => {
  const isos = MILESTONES.map(m => m.iso);
  assert.deepEqual(isos, [...isos].sort());
});

test('før reformdagen er 14. jan. ikke næste', () => {
  const s = milestoneStates(MILESTONES, at(2026, 11, 30, 8));
  assert.equal(byIso(s, '2026-11-30').state, 'next');
  assert.equal(byIso(s, '2027-01-14').state, 'future');
});

test('den 18. december er 14. januar næste milepæl', () => {
  const s = milestoneStates(MILESTONES, at(2026, 12, 18));
  assert.equal(byIso(s, '2026-12-01').tag, 'Afholdt');
  assert.equal(byIso(s, '2027-01-14').state, 'next');
  assert.equal(byIso(s, '2027-01-14').tag, 'Næste · om 27 dage');
  assert.equal(byIso(s, '2027-03-05').tag, 'om 77 dage');
  assert.equal(byIso(s, '2027-05-31').tag, 'Kommer');
});

test('på selve dagen står der "I dag", ikke "om 0 dage"', () => {
  const s = milestoneStates(MILESTONES, at(2027, 1, 14));
  assert.equal(byIso(s, '2027-01-14').tag, 'I dag');
  assert.equal(byIso(s, '2027-01-14').state, 'next');
});

test('ental: "om 1 dag"', () => {
  const s = milestoneStates(MILESTONES, at(2027, 1, 13));
  assert.equal(byIso(s, '2027-01-14').tag, 'Næste · om 1 dag');
});

test('et skøn som "Maj 2027" får aldrig et dagstal', () => {
  const s = milestoneStates(MILESTONES, at(2027, 4, 1));
  assert.equal(byIso(s, '2027-05-31').tag, 'Næste');
});

test('efter sidste milepæl er alt afholdt, og den sidste vises', () => {
  const s = milestoneStates(MILESTONES, at(2028, 10, 1));
  assert.ok(s.every(m => m.state === 'past'));
  assert.equal(focusIndex(s), s.length - 1);
});

test('der er altid højst én næste milepæl', () => {
  for (let d = new Date(2026, 7, 1); d < new Date(2028, 10, 1); d.setDate(d.getDate() + 3)) {
    const s = milestoneStates(MILESTONES, d);
    assert.ok(s.filter(m => m.state === 'next').length <= 1, d.toDateString());
  }
});
