// Bevægelse: animationer må aldrig skjule indhold, heller ikke når de er slået fra.
const { test, expect } = require('./fixtures');

const opacity = loc => loc.evaluate(el => Number(getComputedStyle(el).opacity));

test('med "reducer bevægelse" er alt indhold synligt med det samme', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  // Uden at rulle: også afsnit langt nede skal være synlige.
  const reveals = page.locator('.reveal');
  const n = await reveals.count();
  for (let i = 0; i < n; i++) expect(await opacity(reveals.nth(i))).toBe(1);
  // ECTS-søjlen er tegnet færdig.
  const w = await page.locator('#stack .seg.nat').evaluate(el => el.getBoundingClientRect().width);
  expect(w).toBeGreaterThan(50);
});

test('uden "reducer bevægelse" toner afsnit frem, når man ruller til dem', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  const target = page.locator('#naeste .card').first();
  expect(await opacity(target)).toBe(0);
  await target.scrollIntoViewIfNeeded();
  await expect.poll(() => opacity(target), { timeout: 3000 }).toBe(1);
});
