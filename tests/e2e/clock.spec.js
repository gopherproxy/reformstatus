// Fastfrosset ur: tidslinje og nedtælling testes på faste datoer.
const { test, expect } = require('./fixtures');

async function openAt(page, iso) {
  await page.clock.setFixedTime(new Date(iso));
  // Reduceret bevægelse, så tallene står færdige med det samme.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
}
const counters = page => page.locator('.counter b');
const ms = (page, iso) => page.locator(`#tl .ms[data-iso="${iso}"]`);

test('18. december: 14. januar er næste milepæl', async ({ page }) => {
  await openAt(page, '2026-12-18T10:00:00+01:00');
  await expect(counters(page).nth(0)).toHaveText('27');
  await expect(ms(page, '2027-01-14')).toHaveClass(/next/);
  await expect(ms(page, '2027-01-14')).toContainText('Næste · om 27 dage');
  await expect(ms(page, '2026-12-01')).toContainText('Afholdt');
  await expect(page.locator('#detail')).toContainText('14. jan. 2027');
});

test('14. januar: der står "I dag"', async ({ page }) => {
  await openAt(page, '2027-01-14T09:00:00+01:00');
  await expect(counters(page).nth(0)).toHaveText('0');
  await expect(ms(page, '2027-01-14')).toContainText('I dag');
});

test('efter opstart i 2028: alt er afholdt', async ({ page }) => {
  await openAt(page, '2028-10-01T12:00:00+02:00');
  await expect(counters(page).nth(0)).toHaveText('0');
  await expect(counters(page).nth(1)).toHaveText('0');
  await expect(page.locator('#tl .ms.next')).toHaveCount(0);
  await expect(page.locator('#tl .ms.past')).toHaveCount(8);
  await expect(page.locator('#detail')).toContainText('Sep. 2028');
});
