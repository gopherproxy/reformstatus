// Tilgængelighed: automatisk scanning med axe mod WCAG 2.1 A og AA.
const { test, expect } = require('./fixtures');
const AxeBuilder = require('@axe-core/playwright').default;

test('ingen WCAG-fejl, axe kan finde', async ({ page }) => {
  // Med reduceret bevægelse er alt synligt, så axe kan måle kontrasten overalt.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const result = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .exclude('#net') // det dekorative baggrundsnetværk
    .analyze();
  // Fejlbeskeden viser både reglen og de elementer, der bryder den.
  const summary = result.violations.map(v =>
    `${v.id}: ${v.help}\n` + v.nodes.map(n => `   ${n.target.join(' ')}  ${(n.any[0] || n.all[0] || {}).message || ''}`).join('\n'));
  expect(summary, summary.join('\n')).toEqual([]);
});
