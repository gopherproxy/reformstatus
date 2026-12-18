// Interaktioner: filter, faneblade, knap og tidslinje skal gøre det, de lover.
const { test, expect } = require('./fixtures');

test.beforeEach(async ({ page }) => { await page.goto('/'); });

test('statusfilteret dæmper alt andet end den valgte status', async ({ page }) => {
  const hero = page.locator('.legend');
  await hero.getByRole('button', { name: 'Udkast' }).click();
  await expect(hero.getByRole('button', { name: 'Udkast' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#pbait')).not.toHaveClass(/dim/);
  await expect(page.locator('#landskab')).toHaveClass(/dim/);
  await expect(page.locator('#tidsplan')).toHaveClass(/dim/);

  await page.getByRole('button', { name: 'Vis alle' }).click();
  await expect(page.locator('section.block.dim')).toHaveCount(0);
});

test('samme statusknap to gange slår filteret fra igen', async ({ page }) => {
  const btn = page.locator('.legend').getByRole('button', { name: 'Åbent' });
  await btn.click();
  await btn.click();
  await expect(btn).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('section.block.dim')).toHaveCount(0);
});

test('knappen i landskabet fremhæver det relevante for SOFT og WEB', async ({ page }) => {
  const sw = page.getByRole('switch');
  await sw.click();
  await expect(sw).toHaveAttribute('aria-checked', 'true');
  await expect(page.locator('#fams')).toHaveClass(/focus-on/);
});

test('fanebladene for studieretninger skifter indhold', async ({ page }) => {
  await expect(page.locator('#tabpanel')).toContainText('Software livscyklus');
  await page.getByRole('tab', { name: 'AI-arkitektur' }).click();
  await expect(page.getByRole('tab', { name: 'AI-arkitektur' })).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('#tabpanel')).toContainText('AI og data');
});

test('fanebladene for SOFT og WEB skifter indhold', async ({ page }) => {
  await page.getByRole('tab', { name: 'PBA WEB' }).click();
  await expect(page.locator('#swpanel')).toContainText('Ingen direkte efterfølger');
  await page.getByRole('tab', { name: 'PBA SOFT' }).click();
  await expect(page.locator('#swpanel')).toContainText('sidste optag vinter 2028');
});

test('klik på en milepæl viser beskrivelsen', async ({ page }) => {
  await page.locator('#tidsplan').scrollIntoViewIfNeeded();
  await page.locator('#tl .lab', { hasText: '5. mar. 2027' }).click();
  await expect(page.locator('#detail')).toContainText('Endeligt udkast');
});

test('statusfilteret kan bruges med tastaturet', async ({ page }) => {
  const btn = page.locator('.legend').getByRole('button', { name: 'Planlagt' });
  await btn.focus();
  await page.keyboard.press('Enter');
  await expect(btn).toHaveAttribute('aria-pressed', 'true');
});

test('mus over søjlen fremhæver den matchende forklaring', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Hover findes ikke på mobil');
  await page.locator('#stack').scrollIntoViewIfNeeded();
  await page.locator('#stack .seg.lok').hover();
  await expect(page.locator('#keys li[data-k="lok"]')).toHaveClass(/hi/);
  await expect(page.locator('#keys li[data-k="nat"]')).not.toHaveClass(/hi/);
});
