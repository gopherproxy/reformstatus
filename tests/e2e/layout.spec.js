// Layout: siden opfører sig som slides, hvor hvert afsnit fylder hele skærmen.
const { test, expect } = require('./fixtures');

test('hvert afsnit fylder mindst hele skærmen', async ({ page }) => {
  await page.goto('/');
  const viewport = page.viewportSize().height;
  const sections = await page.locator('main > section').evaluateAll(els =>
    els.map(e => ({ name: e.id || e.className, h: e.getBoundingClientRect().height })));
  expect(sections.length).toBeGreaterThan(5);
  for (const s of sections) expect(s.h, `afsnittet "${s.name}"`).toBeGreaterThanOrEqual(viewport - 1);
});

test('knappen på forsiden er synlig og fører til første afsnit', async ({ page }) => {
  await page.goto('/');
  const go = page.getByRole('link', { name: 'Se hvor vi står' });
  await expect(go).toBeInViewport();
  await go.click();
  await expect(page.locator('#tre h2')).toBeInViewport();
});

test('knappen står stille med "reducer bevægelse"', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const anim = await page.locator('.go').evaluate(el => getComputedStyle(el).animationName);
  expect(anim).toBe('none');
});
