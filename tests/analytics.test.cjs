const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const source = name => fs.readFileSync(path.join(__dirname, '../preview-v4', name), 'utf8');

function node() {
  return { children: [], handlers: {}, hidden: false, textContent: '', disabled: false,
    appendChild(child) { this.children.push(child); },
    addEventListener(name, handler) { this.handlers[name] = handler; },
    setAttribute() {}, focus() {}, querySelector() { return node(); } };
}
function analytics({ choice = null, hostname = 'zhuna77.ru', storageBlocked = false } = {}) {
  const body = node(), head = node(), footer = node(), events = {}, calls = [];
  let saved = choice, reloads = 0;
  const window = { ym: (...args) => calls.push(args) };
  const context = { window, URL, Set, Date,
    location: { protocol: 'https:', hostname, reload() { reloads++; } },
    localStorage: {
      getItem() { if (storageBlocked) throw Error('blocked'); return saved; },
      setItem(key, value) { if (storageBlocked) throw Error('blocked'); saved = value; }
    },
    document: { head, body, currentScript: { src: 'https://zhuna77.ru/analytics.js' },
      createElement: node, querySelector: () => footer,
      addEventListener(name, handler) { events[name] = handler; } }
  };
  // Isolated fixture ID; this VM never loads the external script or sends data.
  vm.runInNewContext(source('analytics.js').replace(/var COUNTER = \d+;/, 'var COUNTER = 123;'), context);
  const choose = value => body.children[0].handlers.click({ target: { closest: () => ({ getAttribute: () => value }) } });
  return { window, body, head, calls, events, choose, get saved() { return saved; }, get reloads() { return reloads; } };
}
test('no requests or events before consent, and after refusal', () => {
  const h = analytics();
  assert.equal(h.head.children.some(n => n.src), false);
  h.window.zhunaAnalytics('lead_success', 'id-1');
  assert.equal(h.calls.length, 0);
  h.choose('no');
  assert.equal(h.saved, 'no'); assert.equal(h.calls.length, 0);
  assert.equal(analytics({ choice: 'no' }).calls.length, 0);
});
test('consent loads once, counts accepted leads once, and sends no payload/ID', () => {
  const h = analytics(); h.choose('yes'); h.choose('yes');
  assert.equal(h.calls.filter(c => c[1] === 'init').length, 1);
  assert.equal(h.calls[0][2].webvisor, false);
  h.window.zhunaAnalytics('lead_success', 'private-request-id');
  h.window.zhunaAnalytics('lead_success', 'private-request-id');
  assert.deepEqual(h.calls.filter(c => c[1] === 'reachGoal'), [[123, 'reachGoal', 'lead_success']]);
  h.choose('no');
  h.window.zhunaAnalytics('telegram_click');
  assert.equal(h.calls.at(-1)[1], 'destruct'); assert.equal(h.reloads, 1);
});
test('GitHub/local previews never collect or display tracking UI', () => {
  for (const hostname of ['nataliazhura.github.io', 'localhost', '127.0.0.1']) {
    const h = analytics({ hostname, choice: 'yes' });
    h.window.zhunaAnalytics('telegram_click');
    assert.equal(h.calls.length, 0); assert.equal(h.body.children.length, 0);
  }
});
test('blocked storage and blocked tracker do not throw', () => {
  const h = analytics({ storageBlocked: true }); h.choose('yes');
  h.window.ym = () => { throw Error('tracker blocked'); };
  assert.doesNotThrow(() => h.window.zhunaAnalytics('lead_success', 'id'));
});
test('delegated Telegram clicks include links added by form, exclude other hosts', () => {
  const h = analytics({ choice: 'yes' });
  for (const href of ['https://example.com/', 'mailto:zhurnatalia@mail.ru', 'https://t.me/NATALIA19770712']) {
    h.events.click({ target: { closest: () => ({ href }) } });
  }
  assert.deepEqual(h.calls.filter(c => c[1] === 'reachGoal'), [[123, 'reachGoal', 'telegram_click']]);
});

function form(response, trackerThrows = false) {
  const fields = { n: { value: 'Технический тест' }, c: { value: 'Не отвечать' }, t: { value: 'Проверка аналитики' }, a: { checked: true } };
  const f = node(), button = node(), status = node(), close = node(), d = node();
  f.elements = fields; f.reportValidity = () => true; f.reset = () => { f.didReset = true; };
  f.querySelectorAll = () => Object.values(fields);
  f.querySelector = selector => ({ '.go': button, '.feedback': status, '.x': close })[selector];
  d.querySelector = selector => selector === 'form' ? f : node(); d.showModal = () => {}; d.close = () => {};
  const events = {}, goals = [], sent = [];
  vm.runInNewContext(source('mailform.js'), {
    window: { zhunaAnalytics(...args) { if (trackerThrows) throw Error('blocked'); goals.push(args); } },
    URL, crypto: { randomUUID: () => 'request-1' }, HTMLDialogElement: function () {},
    AbortController, setTimeout, clearTimeout,
    fetch: async (url, opts) => { sent.push(JSON.parse(opts.body)); if (response instanceof Error) throw response; return response; },
    document: { title: 'Test', currentScript: { src: 'https://zhuna77.ru/mailform.js' }, head: node(), body: node(),
      createElement: tag => tag === 'dialog' ? d : node(), addEventListener: (name, handler) => { events[name] = handler; } }
  });
  events.click({ target: { closest: () => node() }, preventDefault() {} });
  return { f, goals, status, sent, submit: () => f.handlers.submit({ preventDefault() {} }) };
}
test('rejected, malformed and failed responses never become successful conversions', async () => {
  for (const response of [new Error('network'), { ok: false, json: async () => ({ accepted: true }) },
    { ok: true, json: async () => ({ accepted: false }) }, { ok: true, json: async () => { throw Error('json'); } }]) {
    const h = form(response); await h.submit();
    assert.equal(h.goals.filter(g => g[0] === 'lead_success').length, 0);
    assert.equal(h.f.didReset, undefined);
    assert.match(h.status.textContent, /Не удалось/);
  }
});
test('only confirmed acceptance counts, broken analytics cannot turn success into error', async () => {
  for (const broken of [false, true]) {
    const h = form({ ok: true, json: async () => ({ accepted: true }) }, broken); await h.submit();
    assert.equal(h.f.didReset, true); assert.match(h.status.textContent, /Заявка принята/);
    if (!broken) assert.deepEqual(h.goals, [['lead_form_open'], ['lead_success', 'request-1']]);
    assert.equal(h.sent[0].delivery, 'both');
  }
});
