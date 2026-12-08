import { test, expect, type Page } from '@playwright/test';

async function fillLead(page: Page) {
  await page.locator('#top').getByRole('button', { name: 'Обсудить задачу', exact: true }).click();
  await page.getByLabel('Имя', { exact: true }).fill('Тестовая заявка');
  await page.getByLabel('Почта, телефон или Telegram').fill('test@example.com');
  await page.getByLabel('Задача', { exact: true }).fill('Проверка без отправки сообщений');
}

test('static HTML, portrait, navigation and three migrated legal documents', async ({ page, request }) => {
  const errors: string[] = [];
  page.on('pageerror', e => errors.push(e.message));
  const html = await (await request.get('/')).text();
  expect(html).toContain('330507253817');
  expect(html).toContain('финансы, бизнес-процессы и применение AI');
  expect(html).toContain('https://zhuna77.ru/');
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  await expect(page.getByRole('img', { name: 'Наталья Журавлева' })).toBeVisible();
  expect(await page.locator('#top img').evaluate((el: HTMLImageElement) => el.naturalWidth)).toBeGreaterThan(0);
  const missing = await page.locator('a[href^="#"]').evaluateAll(links => links.filter(a => !document.getElementById(a.getAttribute('href')!.slice(1))).map(a => a.textContent));
  expect(missing).toEqual([]);
  for (const [id, text] of [['privacy', 'Порядок хранения и защиты'], ['consent', 'Согласие действует'], ['terms', 'Закрывающие документы']]) {
    const result = await request.get(`/legal/${id}.html`);
    expect(result.ok()).toBeTruthy();
    expect(await result.text()).toContain(text);
  }
  expect(await page.locator('a[href="mailto:zhurnatalia@mail.ru"]').count()).toBeGreaterThan(0);
  await expect(page.getByRole('link', { name: /Написать мне в Telegram/ })).toHaveAttribute('href', 'https://t.me/NATALIA19770712');
  await expect(page.getByRole('button', { name: 'Отправить в Telegram', exact: true })).toBeHidden();
  await page.getByRole('button', { name: 'Вопросы и ответы', exact: true }).click();
  await page.locator('#faq summary').first().click();
  await expect(page.locator('#faq details').first()).toHaveAttribute('open', '');
  expect(errors).toEqual([]);
});

test('all price buttons choose the matching service', async ({ page }) => {
  await page.goto('/');
  for (let i = 0; i < 7; i++) {
    await page.getByRole('button', { name: 'Все цены и сроки', exact: true }).click();
    const cards = page.locator('#pricing button');
    expect(await cards.count()).toBe(7);
    const title = await cards.nth(i).locator('h3').innerText();
    await cards.nth(i).click();
    await expect(page.getByRole('combobox')).toHaveValue(title);
    await expect(page.getByLabel('Имя', { exact: true })).toBeFocused();
    await page.getByRole('button', { name: 'Закрыть окно', exact: true }).click();
  }
});

test('three main sections; biography, process and documents open on demand', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('main > section')).toHaveCount(3);
  await expect(page.getByRole('dialog')).toHaveCount(0);
  for (const [trigger, title] of [
    ['Обо мне', 'Обо мне'],
    ['Как проходит работа', 'Как проходит работа'], ['Документы и реквизиты', 'Документы и реквизиты'],
  ]) {
    const opener = (trigger === 'Обо мне' ? page.locator('#top') : page).getByRole('button', { name: trigger, exact: true });
    await opener.click();
    await expect(page.getByRole('dialog', { name: title, exact: true })).toBeVisible();
    if (trigger === 'Обо мне') {
      await expect(page.getByRole('dialog').locator('.about-story')).toContainText('18+ лет');
    }
    if (trigger === 'Документы и реквизиты') {
      await expect(page.getByRole('dialog').getByRole('link')).toHaveCount(4);
    }
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(opener).toBeFocused();
  }
  for (const title of ['Финансы и дашборды', 'Боты и AI-агенты', 'Сайты и веб-сервисы']) {
    await page.getByRole('button', { name: `Подробнее: ${title}`, exact: true }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await expect(page.getByRole('dialog').locator('.price-row').first()).toBeVisible();
    await page.getByRole('button', { name: 'Закрыть окно', exact: true }).click();
  }
});

test('header About opens the full biography and restores focus on close', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.wordmark')).toHaveText('Журавлева. AI');
  const opener = page.getByRole('navigation', { name: 'Основная навигация' }).getByRole('button', { name: 'Обо мне', exact: true });
  await opener.click();
  const dialog = page.getByRole('dialog', { name: 'Обо мне', exact: true });
  await expect(dialog).toBeVisible();
  await expect(dialog.locator('.about-story')).toContainText('2,5 трлн рублей');
  await expect(dialog.locator('.about-story')).toContainText('Claude Code и Codex');
  await page.keyboard.press('Escape');
  await expect(dialog).not.toBeVisible();
  await expect(opener).toBeFocused();
});

test('modal traps keyboard focus, restores the opener, and preserves a draft', async ({ page }) => {
  await page.goto('/');
  await fillLead(page);
  const dialog = page.getByRole('dialog');
  for (let i = 0; i < 13; i++) {
    await page.keyboard.press('Tab');
    expect(await dialog.evaluate(el => el.contains(document.activeElement))).toBe(true);
  }
  expect(await page.evaluate(() => document.body.style.overflow)).toBe('hidden');
  await page.keyboard.press('Escape');
  expect(await page.evaluate(() => document.body.style.overflow)).not.toBe('hidden');
  await expect(page.locator('#top').getByRole('button', { name: 'Обсудить задачу', exact: true })).toBeFocused();
  await page.locator('#top').getByRole('button', { name: 'Обсудить задачу', exact: true }).click();
  await expect(page.getByLabel('Имя', { exact: true })).toHaveValue('Тестовая заявка');
  await expect(page.getByLabel('Задача', { exact: true })).toHaveValue('Проверка без отправки сообщений');
});

test('consent is required; a failure preserves input and retry ID; success clears fields', async ({ page }) => {
  const payloads: Record<string, unknown>[] = [];
  await page.route('**/api/leads', async route => {
    payloads.push(route.request().postDataJSON());
    await route.fulfill({ status: payloads.length === 1 ? 503 : 202, json: { accepted: payloads.length > 1 } });
  });
  await page.goto('/');
  await fillLead(page);
  await page.getByRole('button', { name: 'Отправить на почту' }).click();
  expect(payloads).toHaveLength(0);
  await page.getByRole('checkbox').check();
  await page.getByRole('button', { name: 'Отправить на почту' }).click();
  await expect(page.getByRole('alert')).toContainText('Не удалось подтвердить');
  await expect(page.getByLabel('Имя', { exact: true })).toHaveValue('Тестовая заявка');
  await page.getByRole('button', { name: 'Отправить на почту' }).click();
  await expect(page.getByRole('status')).toContainText('Заявка принята');
  expect(payloads).toHaveLength(2);
  expect(payloads[0].id).toBe(payloads[1].id);
  expect(payloads[1].consent).toBe(true);
  expect(payloads[1].delivery).toBe('email');
  expect(payloads[1].contact).toBe('test@example.com');
  await expect(page.getByRole('checkbox')).not.toBeChecked();
  await expect(page.getByLabel('Имя', { exact: true })).toHaveValue('');
});

test('pending submission prevents duplicates and changed data gets a fresh ID', async ({ page }) => {
  const payloads: Record<string, unknown>[] = [];
  let release: (() => void) | undefined;
  await page.route('**/api/leads', async route => {
    payloads.push(route.request().postDataJSON());
    if (payloads.length === 1) await new Promise<void>(resolve => { release = resolve; });
    await route.fulfill({ status: 503, json: { accepted: false } });
  });
  await page.goto('/');
  await fillLead(page);
  await page.getByRole('checkbox').check();
  await page.getByRole('button', { name: 'Отправить на почту' }).click();
  await expect(page.getByRole('button', { name: 'Отправляем…' })).toBeDisabled();
  await expect(page.getByLabel('Имя', { exact: true })).toBeDisabled();
  await expect.poll(() => payloads.length).toBe(1);
  release!();
  await expect(page.getByRole('alert')).toBeVisible();
  await page.getByLabel('Задача', { exact: true }).fill('Другая задача');
  await page.getByRole('button', { name: 'Отправить на почту' }).click();
  await expect.poll(() => payloads.length).toBe(2);
  expect(payloads[0].id).not.toBe(payloads[1].id);
});

test('Telegram submission stays on site and sends the selected channel; switching changes request ID', async ({ page }) => {
  const payloads: Record<string, unknown>[] = [];
  await page.route('**/api/leads', async route => {
    payloads.push(route.request().postDataJSON());
    await route.fulfill({ status: payloads.length === 1 ? 503 : 202, json: { accepted: payloads.length > 1 } });
  });
  await page.goto('/');
  await fillLead(page);
  await page.getByRole('checkbox').check();
  const tabs = page.context().pages().length;
  await page.getByRole('button', { name: 'Отправить в Telegram', exact: true }).click();
  await expect(page.getByRole('alert')).toBeVisible();
  expect(payloads[0].delivery).toBe('telegram');
  expect(payloads[0].text).toBe('Проверка без отправки сообщений');
  expect(page.context().pages().length).toBe(tabs);
  expect(new URL(page.url()).hostname).toBe('127.0.0.1');
  await page.getByRole('button', { name: 'Отправить на почту', exact: true }).click();
  await expect(page.getByRole('status')).toBeVisible();
  expect(payloads[1].delivery).toBe('email');
  expect(payloads[0].id).not.toBe(payloads[1].id);
});

test('mobile navigation stays at the top while scrolling and resizing the viewport', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const header = page.locator('.site-header');
  for (const height of [844, 700, 844]) {
    await page.setViewportSize({ width: 390, height });
    for (const offset of [0, 450, 1000, 1600]) {
      await page.evaluate(y => window.scrollTo({ top: y, behavior: 'instant' }), offset);
      const bounds = await header.boundingBox();
      expect(bounds).not.toBeNull();
      expect(Math.abs(bounds!.y)).toBeLessThanOrEqual(1);
      await expect(header.getByRole('button', { name: 'Обо мне', exact: true })).toBeInViewport();
    }
  }
  await header.getByRole('button', { name: 'Обо мне', exact: true }).click();
  await expect(page.getByRole('dialog', { name: 'Обо мне', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Закрыть окно', exact: true }).click();
  expect(Math.abs((await header.boundingBox())!.y)).toBeLessThanOrEqual(1);
});

// 305px also covers a 320px Windows viewport with a traditional scrollbar.
for (const width of [305, 320, 390, 768, 1024, 1440]) {
  test(`no horizontal overflow at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    const dimensions = await page.evaluate(() => ({ actual: document.documentElement.scrollWidth, expected: document.documentElement.clientWidth }));
    expect(dimensions.actual).toBeLessThanOrEqual(dimensions.expected + 1);
    const slides = await page.evaluate(() => ({
      height: document.documentElement.scrollHeight,
      viewport: window.innerHeight,
      hero: document.querySelector('#top')!.getBoundingClientRect(),
      photo: document.querySelector('#top img')!.getBoundingClientRect(),
    }));
    // Three content sections; visible examples can make the page taller than three viewports.
    expect(slides.photo.width).toBeLessThanOrEqual(slides.hero.width);
    expect(slides.photo.width).toBeLessThanOrEqual(850);
    expect(slides.photo.height).toBeLessThanOrEqual(slides.hero.height);
    await page.getByRole('button', { name: 'Все цены и сроки', exact: true }).click();
    const modal = await page.getByRole('dialog').evaluate(el => ({ scroll: el.scrollWidth, client: el.clientWidth }));
    expect(modal.scroll).toBeLessThanOrEqual(modal.client + 1);
  });
}
