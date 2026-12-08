import { test, expect } from '@playwright/test';

test('keeps the approved identity and photographs and explains both offers', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.wordmark')).toHaveText('Журавлева. AI');
  await expect(page.locator('h1')).toHaveText('НатальяЖуравлева');
  await expect(page.locator('#top img')).toHaveAttribute('src', './portrait-second.jpg');
  await expect(page.locator('.hero-description')).toContainText('делегировать часть задач AI и сотрудникам');
  await expect(page.locator('.audience-offers article')).toHaveCount(2);
  await expect(page.locator('.example-grid article')).toHaveCount(3);
  await expect(page.locator('.visible-examples')).toContainText('Навести порядок в процессах');
  await expect(page.locator('.visible-examples')).toContainText('Выстроить управление командой');
  await expect(page.locator('.visible-examples')).toContainText('Сделать финансы понятными');
  await expect(page.locator('.visible-process li')).toHaveCount(3);
  await expect(page.locator('body')).not.toContainText('ИИ');
  for (const [label, service] of [['Собственнику бизнеса', 'AI для управленческой отчетности и бюджетов'], ['Финансовой команде', 'Финмодели и интерактивные дашборды']]) {
    await page.locator('.audience-offers article').filter({ has: page.getByRole('heading', { name: label, exact: true }) }).getByRole('button', { name: 'Обсудить задачу', exact: true }).click();
    await expect(page.getByRole('combobox')).toHaveValue(service);
    await expect(page.getByRole('dialog')).toContainText('отправить мне заявку');
    await page.keyboard.press('Escape');
  }
  await page.getByRole('navigation').getByRole('button', { name: 'Обо мне', exact: true }).click();
  await expect(page.locator('.about-portrait')).toHaveAttribute('src', './portrait-main.jpg');
  await page.locator('.about-portrait').evaluate((el: HTMLImageElement) => el.decode());
  await expect(page.getByRole('dialog')).not.toContainText('ИИ');
});
