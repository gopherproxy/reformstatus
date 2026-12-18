// Indholdstjek: tal og statusmærker skal hænge sammen, også efter en hurtig rettelse.
const { test, expect } = require('./fixtures');

test('ECTS-søjlen og forklaringen giver begge 195', async ({ page }) => {
  await page.goto('/');
  const segs = await page.locator('#stack .seg').evaluateAll(els =>
    els.map(e => ({ n: Number(e.textContent), w: parseFloat(e.style.getPropertyValue('--w')) })));
  const keys = await page.locator('#keys li b').allTextContents();

  expect(segs.reduce((a, s) => a + s.n, 0)).toBe(195);
  expect(keys.reduce((a, t) => a + parseInt(t, 10), 0)).toBe(195);
  // Hver søjles bredde skal svare til dens andel af 195 ECTS.
  for (const s of segs) expect(Math.abs(s.w - (s.n / 195) * 100)).toBeLessThan(0.2);
});

test('hvert afsnit med status har præcis ét matchende statusmærke', async ({ page }) => {
  await page.goto('/');
  const labels = { besluttet: 'Besluttet', planlagt: 'Planlagt', udkast: 'Udkast', aabent: 'Åbent' };
  const blocks = page.locator('section.block[data-status]:not([data-status=""])');
  const count = await blocks.count();
  expect(count).toBeGreaterThan(0);
  for (let i = 0; i < count; i++) {
    const block = blocks.nth(i);
    const status = await block.getAttribute('data-status');
    const chip = block.locator('.head .chip');
    await expect(chip).toHaveCount(1);
    await expect(chip).toHaveClass(new RegExp(status));
    await expect(chip).toHaveText(labels[status]);
  }
});
