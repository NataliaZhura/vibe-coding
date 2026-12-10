(function () {
  'use strict';
  var API = 'https://zhuna77.ru/api/leads';
  var source = new URL(document.currentScript.src);
  var privacy = new URL('privacy.html', source).href;
  var consent = new URL('consent.html', source).href;
  var css = '#mf{margin:auto;max-height:calc(100dvh - 32px);overflow:auto;border:1px solid #D8CBBE;padding:0;max-width:560px;width:calc(100% - 32px);background:#F6F1EA;color:#2B2420}' +
    '#mf::backdrop{background:rgba(43,36,32,.55)}' +
    '#mf form{padding:28px 24px;display:grid;gap:16px;font:400 16px/1.5 "Montserrat",system-ui,sans-serif}' +
    '#mf h3{font-family:"Playfair Display",Georgia,serif;font-weight:500;font-size:26px;margin:0;padding-right:42px}' +
    '#mf .sub,#mf .hint{margin:0;color:#5C4F46;font-size:13px;line-height:1.6}' +
    '#mf label{display:grid;gap:6px;font-size:14px;color:#5C4F46}' +
    '#mf input[type=text],#mf textarea{font:inherit;font-size:16px;padding:11px 12px;border:1px solid #A99A8D;background:#fff;color:#2B2420;border-radius:0;width:100%;box-sizing:border-box}' +
    '#mf textarea{min-height:110px;resize:vertical}' +
    '#mf .ok{display:flex;gap:10px;align-items:flex-start;font-size:13px}' +
    '#mf .ok input{margin:3px 0 0;width:20px;height:20px;flex-shrink:0;accent-color:#785137}' +
    '#mf a{color:#63452F;text-underline-offset:3px}' +
    '#mf .go{min-height:50px;padding:12px 24px;border:0;background:#785137;color:#fff;font:500 15px/1.4 "Montserrat",sans-serif;cursor:pointer}' +
    '#mf .go:hover{background:#5C3E2B}#mf .go:disabled{opacity:.6;cursor:wait}' +
    '#mf .x{position:absolute;top:8px;right:8px;width:44px;height:44px;background:none;border:0;font-size:28px;line-height:1;color:#5C4F46;cursor:pointer}' +
    '#mf :focus-visible{outline:2px solid #785137;outline-offset:3px}' +
    '#mf .feedback{margin:0;font-size:14px;overflow-wrap:anywhere}#mf .feedback:empty{display:none}' +
    '#mf [role=alert]{color:#8B2727}#mf .feedback[role=status]{color:#375133}';
  var html = '<form>' +
    '<button type="button" class="x" aria-label="Закрыть">×</button>' +
    '<h3 id="mf-title">Обсудить задачу</h3>' +
    '<p class="sub" id="mf-description">Получаю заявки на почту и в личный Telegram. Отвечу по указанному вами контакту.</p>' +
    '<label>Как к вам обращаться<input type="text" name="n" autocomplete="name" maxlength="100" required></label>' +
    '<label>Как с вами связаться<input type="text" name="c" maxlength="120" placeholder="Телефон, Telegram или почта" required></label>' +
    '<label>Что нужно сделать<textarea name="t" maxlength="2000" placeholder="Коротко опишите вашу задачу" required></textarea></label>' +
    '<label class="ok"><input type="checkbox" name="a" required><span>Даю <a href="' + consent + '" target="_blank" rel="noopener">согласие на обработку персональных данных</a> по <a href="' + privacy + '" target="_blank" rel="noopener">политике</a>, включая отправку заявки на почту и в Telegram Натальи.</span></label>' +
    '<button type="submit" class="go">Отправить заявку</button>' +
    '<p class="feedback" role="status" aria-live="polite"></p>' +
    '<p class="hint">Можно связаться напрямую: <a href="mailto:zhurnatalia@mail.ru">zhurnatalia@mail.ru</a> или <a href="https://t.me/NATALIA19770712" target="_blank" rel="noopener">Telegram</a>.</p>' +
    '</form>';
  var dlg = null, opener = null, busy = false, lastRequest = null;
  function build() {
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    var d = document.createElement('dialog'); d.id = 'mf'; d.setAttribute('aria-labelledby', 'mf-title');
    d.setAttribute('aria-describedby', 'mf-description'); d.innerHTML = html; document.body.appendChild(d);
    var f = d.querySelector('form'), go = f.querySelector('.go'), status = f.querySelector('.feedback');
    function feedback(text, error) { status.setAttribute('role', error ? 'alert' : 'status'); status.textContent = text; }
    function setBusy(value) {
      busy = value; go.disabled = value; go.textContent = value ? 'Отправляю…' : 'Отправить заявку';
      f.querySelectorAll('input,textarea').forEach(function (el) { el.disabled = value; });
    }
    f.addEventListener('input', function () { if (!busy) feedback('', false); });
    f.addEventListener('submit', async function (e) {
      e.preventDefault(); if (busy || !f.reportValidity()) return;
      var payload = { name: f.elements.n.value.trim(), contact: f.elements.c.value.trim(), text: f.elements.t.value.trim(),
        service: 'Заявка с сайта: ' + document.title.slice(0, 130), consent: f.elements.a.checked,
        consentVersion: 'lead-dual-v2', delivery: 'both' };
      if (!payload.name || !payload.contact || !payload.text || !payload.consent) {
        feedback('Заполните имя, контакт и задачу, затем отметьте согласие.', true); return;
      }
      var serialized = JSON.stringify(payload);
      if (!lastRequest || lastRequest.payload !== serialized) lastRequest = { payload: serialized, id: crypto.randomUUID() };
      payload.id = lastRequest.id;
      setBusy(true); feedback('', false);
      var controller = new AbortController(), timer = setTimeout(function () { controller.abort(); }, 15000);
      try {
        var response = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload), credentials: 'omit', signal: controller.signal });
        var result = await response.json();
        if (!response.ok || result.accepted !== true) throw new Error('not-accepted');
        try { if (window.zhunaAnalytics) window.zhunaAnalytics('lead_success', payload.id); } catch (_) {}
        f.reset(); lastRequest = null;
        feedback('Заявка принята. Я отвечу по указанному контакту.', false);
      } catch (_) {
        feedback('Не удалось подтвердить приём заявки. Данные сохранены в форме. Попробуйте ещё раз или напишите мне напрямую.', true);
      } finally { clearTimeout(timer); setBusy(false); }
    });
    f.querySelector('.x').addEventListener('click', function () { d.close(); });
    d.addEventListener('click', function (e) { if (e.target === d) d.close(); });
    d.addEventListener('close', function () { if (opener) opener.focus({ preventScroll: true }); });
    return d;
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-lead-form]');
    if (!a || typeof HTMLDialogElement !== 'function') return;
    e.preventDefault(); opener = a; dlg = dlg || build(); dlg.showModal();
    try { if (window.zhunaAnalytics) window.zhunaAnalytics('lead_form_open'); } catch (_) {}
    if (!busy) dlg.querySelector('input[name=n]').focus();
  });
})();
