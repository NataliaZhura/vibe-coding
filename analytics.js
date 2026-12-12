(function () {
  'use strict';
  // Counter owned by ZhuNa1977 for zhuna77.ru.
  var COUNTER = 115005414;
  var KEY = 'zhuna-analytics-v1';
  var allowed = location.protocol === 'https:' && location.hostname === 'zhuna77.ru';
  var active = false, started = false, seen = new Set();
  var choice = null;
  try { choice = localStorage.getItem(KEY); } catch (_) {}

  function start() {
    if (!allowed || !COUNTER || started) return;
    started = true; active = true;
    window.ym = window.ym || function () { (window.ym.a = window.ym.a || []).push(arguments); };
    window.ym.l = Date.now();
    var tag = document.createElement('script');
    tag.async = true; tag.src = 'https://mc.yandex.ru/metrika/tag.js?id=' + COUNTER;
    document.head.appendChild(tag);
    window.ym(COUNTER, 'init', {
      webvisor: false, clickmap: false, trackLinks: false,
      trackHash: false, accurateTrackBounce: true, ecommerce: false,
      disableYtm: true
    });
  }

  // No form values, contact details or request IDs are sent to Metrica.
  window.zhunaAnalytics = function (goal, requestId) {
    try {
      if (!active || ['lead_success', 'telegram_click', 'lead_form_open'].indexOf(goal) < 0) return;
      if (goal === 'lead_success') {
        if (!requestId || seen.has(requestId)) return;
        seen.add(requestId);
      }
      window.ym(COUNTER, 'reachGoal', goal);
    } catch (_) { /* Analytics must never interrupt a lead submission. */ }
  };

  // Do not display tracking UI or collect preview/development visits.
  if (!allowed || !COUNTER) return;
  var source = new URL(document.currentScript.src);
  var css = document.createElement('link');
  css.rel = 'stylesheet'; css.href = new URL('analytics.css?v=1', source).href;
  document.head.appendChild(css);
  var banner = document.createElement('aside');
  banner.id = 'analytics-choice';
  banner.setAttribute('aria-label', 'Статистика сайта');
  banner.innerHTML = '<p>Разрешить статистику посещений и обращений через Яндекс Метрику? ' +
    'Сайт и форма работают при любом выборе. <a href="' + new URL('privacy.html#analytics', source).href + '">Подробнее</a></p>' +
    '<div><button type="button" data-choice="yes">Разрешить</button>' +
    '<button type="button" data-choice="no">Не разрешать</button></div>';
  banner.hidden = choice === 'yes' || choice === 'no';
  document.body.appendChild(banner);
  var settings = document.createElement('button');
  settings.type = 'button'; settings.className = 'analytics-settings';
  settings.textContent = 'Настройки статистики';
  (document.querySelector('footer') || document.body).appendChild(settings);
  settings.addEventListener('click', function () {
    banner.hidden = false;
    banner.querySelector('button').focus();
  });
  banner.addEventListener('click', function (e) {
    var button = e.target.closest('[data-choice]');
    if (!button) return;
    choice = button.getAttribute('data-choice');
    try { localStorage.setItem(KEY, choice); } catch (_) {}
    banner.hidden = true;
    if (choice === 'yes') start();
    else if (started) {
      active = false;
      try { window.ym(COUNTER, 'destruct'); } catch (_) {}
      // Reload to fully stop the library; the saved refusal prevents loading it.
      location.reload();
    }
  });
  document.addEventListener('click', function (e) {
    var link = e.target.closest && e.target.closest('a[href]');
    if (!link) return;
    try {
      var url = new URL(link.href);
      if (url.protocol === 'https:' && url.hostname === 't.me') window.zhunaAnalytics('telegram_click');
    } catch (_) {}
  });
  if (choice === 'yes') start();
})();
