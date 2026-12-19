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

test('baggrundsnetværket i toppen bliver tegnet', async ({ page }) => {
  await page.goto('/');
  // Tæller pixels, der ikke er gennemsigtige. Et tomt lærred giver 0.
  await expect.poll(() => page.locator('#net').evaluate(c => {
    const { data } = c.getContext('2d').getImageData(0, 0, c.width, c.height);
    let n = 0;
    for (let i = 3; i < data.length; i += 4) if (data[i] > 0) n++;
    return n;
  })).toBeGreaterThan(500);
});

test('siden har sit eget ikon, så browseren ikke beder om /favicon.ico', async ({ page }) => {
  // Headless Chromium henter ikke selv /favicon.ico, så en 404 der viser sig
  // i en almindelig browser, ses ikke i konsollen her. Derfor tjekkes det direkte.
  await page.goto('/');
  const href = await page.locator('link[rel="icon"]').getAttribute('href');
  expect(href).toMatch(/^data:image\/svg\+xml,/);
});
