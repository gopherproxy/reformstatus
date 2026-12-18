// Røgtest: siden loader, uden fejl, og navigationen hænger sammen.
const { test, expect, scrollThrough } = require('./fixtures');

test('siden loader uden fejl i konsollen', async ({ page, errors }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/Reformen: hvor står vi nu\?/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Reformen: hvor står vi nu?');
  await scrollThrough(page);
  expect(errors).toEqual([]);
});

test('alle links i menuen peger på et afsnit, der findes', async ({ page }) => {
  await page.goto('/');
  const hrefs = await page.locator('#nav li a').evaluateAll(as => as.map(a => a.getAttribute('href')));
  expect(hrefs.length).toBeGreaterThan(0);
  for (const href of hrefs) await expect(page.locator(href)).toHaveCount(1);
});

test('menulinjen dukker op, når man ruller ned', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#nav')).not.toHaveClass(/show/);
  await page.locator('#tidsplan').scrollIntoViewIfNeeded();
  await expect(page.locator('#nav')).toHaveClass(/show/);
});
