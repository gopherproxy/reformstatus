// Fælles opsætning for alle Playwright-tests.
const { test: base, expect } = require('@playwright/test');

// Et fast tidspunkt, så tidslinje og nedtælling er ens hver gang testen kører.
const FROZEN = new Date('2026-12-18T10:00:00+01:00');

const test = base.extend({
  // Samler fejl fra siden, så hver test kan tjekke, at der ingen er.
  errors: async ({}, use) => { await use([]); },

  page: async ({ page, errors }, use) => {
    // Google Fonts blokeres, så testene ikke afhænger af nettet.
    // De samme skrifttyper (Caladea og Carlito) installeres lokalt i CI, så visningen er ens.
    await page.route(/fonts\.(googleapis|gstatic)\.com/, route =>
      route.fulfill({ status: 200, contentType: 'text/css', body: '' }));
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    await use(page);
  }
});

// Ruller hele siden igennem, så alle afsnit når at blive vist.
async function scrollThrough(page) {
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  const step = await page.evaluate(() => innerHeight / 2);
  for (let y = 0; y <= height; y += step) {
    await page.evaluate(y => scrollTo(0, y), y);
    await page.waitForTimeout(50);
  }
}

module.exports = { test, expect, FROZEN, scrollThrough };
