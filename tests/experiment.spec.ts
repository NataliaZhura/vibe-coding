import { test, expect } from '@playwright/test';

test('trial makes the two offers, examples and process available without clicks', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Автоматизацияуправленческойотчётности');
  await expect(page.getByRole('heading', { name: 'Собственнику бизнеса', exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Финансовой команде', exact: true })).toBeVisible();
  await expect(page.locator('.example-row')).toHaveCount(3);
  await expect(page.getByText('Демонстрационные эскизы, не клиентские кейсы. Цифры условные.')).toBeVisible();
  await expect(page.locator('.compact-process li')).toHaveCount(3);
  await expect(page.locator('#top').getByRole('link', { name: 'Написать в Telegram' })).toHaveAttribute('href', 'https://t.me/NATALIA19770712');
  await page.locator('#top').getByRole('button', { name: 'Обсудить задачу', exact: true }).click();
  await expect(page.getByRole('dialog')).toContainText('отправить мне заявку');
  await page.getByRole('button', { name: 'Закрыть окно' }).click();
  await page.getByRole('navigation').getByRole('button', { name: 'Обо мне', exact: true }).click();
  await expect(page.locator('.about-portrait')).toHaveAttribute('src', './portrait-second.jpg');
  await expect(page.locator('.about-story')).toContainText('2,5 трлн рублей');
});

for (const width of [320, 390, 768, 1440]) {
  test(`trial remains readable at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await expect(page.locator('main > section')).toHaveCount(3);
    const photo = await page.locator('.hero-portrait img').evaluate((el: HTMLImageElement) => ({ loaded: el.complete && el.naturalWidth > 0, width: el.getBoundingClientRect().width }));
    expect(photo.loaded).toBe(true);
    expect(photo.width).toBeLessThanOrEqual(850);
    if (width < 640) {
      await page.evaluate(() => window.scrollTo({ top: 1300, behavior: 'instant' }));
      expect(Math.abs((await page.locator('.site-header').boundingBox())!.y)).toBeLessThanOrEqual(1);
    }
    await page.getByRole('button', { name: 'Все услуги и цены', exact: true }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    expect(await page.getByRole('dialog').evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
  });
}
