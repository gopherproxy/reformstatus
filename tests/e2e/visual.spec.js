// Visuel regression: skærmbilleder sammenlignes med godkendte baselines.
// Opdatér baselines bevidst med: npm run test:update-snapshots
const { test, expect, FROZEN } = require('./fixtures');

test.describe('udseende @visual', () => {
  test.beforeEach(async ({ page }) => {
    await page.clock.setFixedTime(FROZEN);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
  });

  test('forsiden', async ({ page }) => {
    // Baggrundsnetværket er pynt, og dets tynde streger kantudglattes forskelligt
    // fra Chromium-version til Chromium-version. Det skjules her og testes i smoke.spec.js.
    await page.addStyleTag({ content: '#net{visibility:hidden!important}' });
    await expect(page).toHaveScreenshot('forside.png');
  });

  for (const id of ['landskab', 'tidsplan', 'pbait', 'naeste']) {
    test(`afsnit: ${id}`, async ({ page }) => {
      // Den faste menulinje ville ellers ligge hen over afsnittet.
      await page.addStyleTag({ content: '.nav{display:none!important}' });
      await expect(page.locator(`#${id}`)).toHaveScreenshot(`${id}.png`);
    });
  }
});
