// Visuel regression: skærmbilleder sammenlignes med godkendte baselines.
// Opdatér baselines bevidst med: npm run test:update-snapshots
const { test, expect, FROZEN } = require('./fixtures');

test.describe('udseende @visual', () => {
  test.beforeEach(async ({ page }) => {
    await page.clock.setFixedTime(FROZEN);
    // Baggrundsnetværket bruger Math.random. Et fast seed gør det ens fra kørsel til kørsel.
    await page.addInitScript(() => {
      let a = 20261201;
      Math.random = () => {
        a |= 0; a = (a + 0x6D2B79F5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
  });

  test('forsiden', async ({ page }) => {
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
