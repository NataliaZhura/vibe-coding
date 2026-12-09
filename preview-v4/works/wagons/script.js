(function () {
  'use strict';

  const STORAGE_KEY = 'wagonMonitorData';
  const wagonTypes = [
    { id: 'gondola', name: 'Полувагон', cargo: 'Уголь, руда, металл и строительные грузы' },
    { id: 'hopper', name: 'Зерновоз', cargo: 'Зерно и зерновые культуры' },
    { id: 'platform', name: 'Фитинговая платформа', cargo: 'Контейнерные перевозки' },
    { id: 'covered', name: 'Крытый вагон', cargo: 'Тарно-штучные и защищаемые грузы' }
  ];
  const directions = { east: 'Восточное', west: 'Западное', south: 'Южное' };
  const emptyData = function () {
    return { schemaVersion: 1, settings: { timezone: 'Europe/Moscow', updateDays: ['Monday', 'Wednesday'], updateTime: '08:00' }, wagonTypes, rateObservations: [], news: [], sources: [], tasks: [], notes: [], reports: [], currentUpdate: { status: 'planned' } };
  };
  const argusSourceUrl = 'https://www.argusmedia.com/ru/methodology/methodology-listing';
  const argusMarchRows = [
    ['gondola', 610, 670, 'Полувагоны, 69 т, уголь, спот'],
    ['gondola', 570, 650, 'Полувагоны, 69 т, уголь, долгосрочные контракты'],
    ['gondola', 850, 910, 'Полувагоны, 75 т, уголь, спот'],
    ['gondola', 860, 960, 'Полувагоны, 75 т, уголь, долгосрочные контракты'],
    ['gondola', 800, 1100, 'Полувагоны, минеральные удобрения и сера'],
    ['hopper', 2450, 2500, 'Хопперы-зерновозы'],
    ['covered', 1540, 1590, 'Крытые вагоны, 138 м³'],
    ['covered', 1850, 1920, 'Крытые вагоны, 158 м³'],
    ['platform', 1050, 1210, 'Фитинговые платформы, 40 футов'],
    ['platform', 740, 800, 'Фитинговые платформы, 60 футов'],
    ['platform', 960, 1110, 'Фитинговые платформы, 80 футов']
  ];
  function seedArgusData() {
    if (data.rateObservations.length) return;
    data.rateObservations = argusMarchRows.map(function (item, index) { const avg = (item[1] + item[2]) / 2; return { id: 'argus-march-2026-' + index, observationDate: '2026-03-24', publishedAt: '2026-03-24', wagonType: item[0], regionFrom: '', regionTo: '', direction: '', rateMin: item[1], rateAvg: avg, rateMax: item[2], median: avg, unit: 'RUB_PER_WAGON_DAY_EXCL_VAT', vatIncluded: false, sourceName: 'Argus, Логистика сухих грузов, 24.03.2026, стр. 34', sourceUrl: argusSourceUrl, evidenceType: 'commercial-report', evidenceNote: item[3] + '; исходный диапазон ' + item[1] + '-' + item[2] + ' руб./сутки без НДС; среднее и медиана рассчитаны как середина диапазона.', reliability: 'high', comment: 'Россия; регион и направление в исходной строке не указаны.', status: 'confirmed', receivedAt: new Date().toISOString() }; });
    data.news = [
      { id: 'argus-news-1', publishedAt: '2026-03-24', title: 'Локальные дефициты парка поддержали ставки полувагонов', summary: 'Argus связывает мартовский рост ставок с ограниченной доступностью парка, задержками выгрузки в дальневосточных портах и сезонными факторами.', sourceName: 'Argus, Логистика сухих грузов, стр. 34-35', sourceUrl: argusSourceUrl, wagonTypes: ['gondola'], direction: 'east', impact: 'positive', status: 'included', addedAt: new Date().toISOString() },
      { id: 'argus-news-2', publishedAt: '2026-03-24', title: 'Спрос на зерновозы в начале весны остается слабым', summary: 'В Argus указано, что средняя аренда хопперов-зерновозов снизилась на 15% к февралю; рынок описан как рынок покупателя.', sourceName: 'Argus, Логистика сухих грузов, стр. 36', sourceUrl: argusSourceUrl, wagonTypes: ['hopper'], direction: 'south', impact: 'negative', status: 'included', addedAt: new Date().toISOString() },
      { id: 'argus-news-3', publishedAt: '2026-03-24', title: 'Спрос на крытые вагоны остается слабым', summary: 'Argus отмечает низкий спрос в первом квартале и ожидает сезонное оживление заявок с потеплением.', sourceName: 'Argus, Логистика сухих грузов, стр. 36', sourceUrl: argusSourceUrl, wagonTypes: ['covered'], direction: '', impact: 'negative', status: 'included', addedAt: new Date().toISOString() }
    ];
    saveData();
  }
  let data;

  function loadData() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) { data = emptyData(); saveData(); return data; }
      data = { ...emptyData(), ...JSON.parse(raw), wagonTypes };
      data.rateObservations = Array.isArray(data.rateObservations) ? data.rateObservations : [];
      data.news = Array.isArray(data.news) ? data.news : []; data.tasks = Array.isArray(data.tasks) ? data.tasks : []; data.reports = Array.isArray(data.reports) ? data.reports : []; data.settings = { ...emptyData().settings, ...(data.settings || {}) };
      return data;
    } catch (error) {
      data = emptyData();
      saveData();
      return data;
    }
  }

  function saveData() { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); }
  function escapeHtml(value) { return String(value ?? '').replace(/[&<>"']/g, function (char) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' })[char]; }); }
  function wagonName(id) { const wagon = wagonTypes.find(function (item) { return item.id === id; }); return wagon ? wagon.name : id || 'Не указано'; }
  function formatNumber(value) { return Number.isFinite(Number(value)) ? Number(value).toLocaleString('ru-RU', { maximumFractionDigits: 2 }) : 'нет данных'; }
  function formatDate(value) { if (!value) return 'Не указано'; const parts = value.split('-'); return parts.length === 3 ? parts.reverse().join('.') : value; }
  function today() { return new Date().toISOString().slice(0, 10); }
  function numeric(value) { const number = Number(String(value ?? '').replace(',', '.')); return Number.isFinite(number) && number >= 0 ? number : null; }

  function populateWagonSelects() {
    const options = wagonTypes.map(function (wagon) { return '<option value="' + wagon.id + '">' + wagon.name + '</option>'; }).join('');
    document.getElementById('rate-wagon-input').innerHTML = options;
    document.getElementById('wagon-filter').insertAdjacentHTML('beforeend', options);
  }

  function comparableRows(row) {
    return data.rateObservations.filter(function (item) {
      return item.status === 'confirmed' && item.wagonType === row.wagonType && (item.regionFrom || '') === (row.regionFrom || '') && (item.regionTo || '') === (row.regionTo || '') && (item.direction || '') === (row.direction || '');
    }).sort(function (a, b) { return (a.observationDate || '').localeCompare(b.observationDate || ''); });
  }

  function trendFor(row) {
    const rows = comparableRows(row); const index = rows.findIndex(function (item) { return item.id === row.id; });
    if (index <= 0) return { label: 'нет базы', className: 'trend-empty', changeRub: null, changePercent: null };
    const previous = numeric(rows[index - 1].rateAvg); const current = numeric(row.rateAvg);
    if (previous === null || current === null || previous === 0) return { label: 'нет базы', className: 'trend-empty', changeRub: null, changePercent: null };
    const changeRub = current - previous; const changePercent = changeRub / previous * 100;
    if (changePercent >= 20) return { label: 'сильный рост', className: 'trend-up', changeRub, changePercent };
    if (changePercent >= 10) return { label: 'растет', className: 'trend-up', changeRub, changePercent };
    if (changePercent <= -20) return { label: 'сильное падение', className: 'trend-down', changeRub, changePercent };
    if (changePercent <= -10) return { label: 'падает', className: 'trend-down', changeRub, changePercent };
    return { label: 'стабильно', className: 'trend-stable', changeRub, changePercent };
  }

  function filteredRows() {
    const wagon = document.getElementById('wagon-filter').value;
    const direction = document.getElementById('direction-filter').value;
    const from = document.getElementById('date-from-filter').value;
    const to = document.getElementById('date-to-filter').value;
    const source = document.getElementById('source-filter').value.trim().toLowerCase();
    return data.rateObservations.filter(function (row) {
      return row.status === 'confirmed' && (!wagon || row.wagonType === wagon) && (!direction || row.direction === direction) && (!from || row.observationDate >= from) && (!to || row.observationDate <= to) && (!source || (row.sourceName || '').toLowerCase().includes(source));
    }).sort(function (a, b) { return (b.observationDate || '').localeCompare(a.observationDate || ''); });
  }

  function renderCards() {
    const grid = document.getElementById('wagon-grid');
    grid.innerHTML = wagonTypes.map(function (wagon) {
      const rows = data.rateObservations.filter(function (row) { return row.status === 'confirmed' && row.wagonType === wagon.id; }).sort(function (a, b) { return (b.observationDate || '').localeCompare(a.observationDate || ''); });
      const row = rows[0];
      if (!row) return '<article class="wagon-card"><p class="section-kicker">Тип актива</p><h3>' + wagon.name + '</h3><p class="wagon-cargo">' + wagon.cargo + '</p><p class="wagon-placeholder">Ставка появится после загрузки данных</p></article>';
      const trend = trendFor(row);
      return '<article class="wagon-card"><p class="section-kicker">Последняя ставка</p><h3>' + wagon.name + '</h3><p class="wagon-cargo">' + wagon.cargo + '</p><div class="card-rate"><strong>' + formatNumber(numeric(row.rateAvg)) + '</strong><span>руб./сутки</span></div><div class="card-meta"><span class="' + trend.className + '">' + escapeHtml(trend.label) + '</span><span>' + formatDate(row.observationDate) + '</span></div></article>';
    }).join('');
  }

  function renderMetrics(rows) {
    const values = rows.map(function (row) { return numeric(row.rateAvg); }).filter(function (value) { return value !== null; }).sort(function (a, b) { return a - b; });
    const median = values.length ? (values.length % 2 ? values[(values.length - 1) / 2] : (values[values.length / 2 - 1] + values[values.length / 2]) / 2) : null;
    const metrics = [['Наблюдений', values.length], ['Среднее', values.length ? values.reduce(function (a, b) { return a + b; }, 0) / values.length : null], ['Минимум', values[0]], ['Максимум', values[values.length - 1]], ['Медиана', median]];
    document.getElementById('period-metrics').innerHTML = metrics.map(function (item) { return '<div class="metric"><span>' + item[0] + '</span><strong>' + (item[0] === 'Наблюдений' ? (item[1] || 0) : formatNumber(item[1])) + (item[0] === 'Наблюдений' ? '' : ' руб.') + '</strong></div>'; }).join('');
  }

  function drawChart(rows) {
    const canvas = document.getElementById('rate-chart'); const box = canvas.getBoundingClientRect(); const ratio = window.devicePixelRatio || 1; const width = Math.max(box.width, 320); const height = 260;
    canvas.width = width * ratio; canvas.height = height * ratio; const ctx = canvas.getContext('2d'); ctx.scale(ratio, ratio); ctx.clearRect(0, 0, width, height);
    const metric = document.getElementById('chart-metric').value; document.getElementById('chart-title').textContent = { rateMin: 'Минимальная ставка', rateAvg: 'Средняя ставка', rateMax: 'Максимальная ставка', median: 'Медианная ставка' }[metric];
    const points = rows.slice().sort(function (a, b) { return (a.observationDate || '').localeCompare(b.observationDate || ''); }).map(function (row) { return { date: row.observationDate, value: numeric(row[metric]) }; }).filter(function (point) { return point.value !== null; });
    document.getElementById('chart-empty').hidden = points.length > 0; document.getElementById('chart-caption').textContent = points.length ? points.length + ' наблюдений' : 'нет данных';
    if (!points.length) return;
    const pad = { left: 52, right: 18, top: 20, bottom: 34 }; const max = Math.max.apply(null, points.map(function (p) { return p.value; })); const min = Math.min.apply(null, points.map(function (p) { return p.value; })); const range = max - min || 1;
    ctx.strokeStyle = '#dfe5e8'; ctx.lineWidth = 1; ctx.font = '12px Arial'; ctx.fillStyle = '#66727d';
    for (let i = 0; i < 4; i += 1) { const y = pad.top + i * (height - pad.top - pad.bottom) / 3; ctx.beginPath(); ctx.moveTo(pad.left, y); ctx.lineTo(width - pad.right, y); ctx.stroke(); ctx.fillText(formatNumber(max - i * range / 3), 4, y + 4); }
    ctx.strokeStyle = '#19724a'; ctx.lineWidth = 3; ctx.beginPath();
    points.forEach(function (point, index) { const x = pad.left + (points.length === 1 ? 0 : index * (width - pad.left - pad.right) / (points.length - 1)); const y = pad.top + (max - point.value) / range * (height - pad.top - pad.bottom); if (index === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); }); ctx.stroke();
    ctx.fillStyle = '#19724a'; points.forEach(function (point, index) { const x = pad.left + (points.length === 1 ? 0 : index * (width - pad.left - pad.right) / (points.length - 1)); const y = pad.top + (max - point.value) / range * (height - pad.top - pad.bottom); ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI * 2); ctx.fill(); if (index === 0 || index === points.length - 1) { ctx.fillStyle = '#66727d'; ctx.fillText(formatDate(point.date).slice(0, 5), x - 15, height - 10); ctx.fillStyle = '#19724a'; } });
  }

  function renderTable(rows) {
    const body = document.getElementById('rates-table-body'); document.getElementById('table-empty').hidden = rows.length > 0;
    body.innerHTML = rows.map(function (row) { const trend = trendFor(row); const change = trend.changeRub === null ? 'нет базы' : (trend.changeRub >= 0 ? '+' : '') + formatNumber(trend.changeRub) + ' (' + (trend.changePercent >= 0 ? '+' : '') + trend.changePercent.toFixed(1) + '%)'; return '<tr><td>' + formatDate(row.observationDate) + '</td><td>' + escapeHtml(wagonName(row.wagonType)) + '</td><td>' + escapeHtml([row.regionFrom, row.regionTo].filter(Boolean).join(' -> ') || 'Не указано') + '</td><td>' + escapeHtml(directions[row.direction] || 'Не указано') + '</td><td>' + formatNumber(numeric(row.rateMin)) + '</td><td>' + formatNumber(numeric(row.rateAvg)) + '</td><td>' + formatNumber(numeric(row.rateMax)) + '</td><td>' + formatNumber(numeric(row.median)) + '</td><td>' + escapeHtml(change) + '</td><td class="' + trend.className + '">' + escapeHtml(trend.label) + '</td><td>' + (row.sourceUrl ? '<a href="' + escapeHtml(row.sourceUrl) + '" target="_blank" rel="noopener">' + escapeHtml(row.sourceName) + '</a>' : escapeHtml(row.sourceName)) + '</td></tr>'; }).join('');
  }

  function render() { const rows = filteredRows(); renderCards(); renderTable(rows); renderMetrics(rows); drawChart(rows); document.getElementById('update-title').textContent = data.rateObservations.length ? 'Ставки обновлены' : 'Данные еще не загружены'; document.getElementById('update-text').textContent = data.rateObservations.length ? 'Последний расчет выполнен по подтвержденным записям.' : 'Добавьте первую ставку вручную или импортируйте CSV.'; document.getElementById('update-status').textContent = data.rateObservations.length ? 'Есть данные' : 'Нет данных'; }
  function renderScheduleStatus() { const day = new Intl.DateTimeFormat('en-US', { timeZone: data.settings.timezone, weekday: 'long' }).format(new Date()); const planned = data.settings.updateDays.includes(day); if (planned) { document.getElementById('update-title').textContent = 'Плановый день обновления'; document.getElementById('update-text').textContent = 'Задачи подготовки активированы. Отчет можно сформировать после проверки данных.'; document.getElementById('update-status').textContent = 'Обновление сегодня'; } }

  function formData(form) { const values = Object.fromEntries(new FormData(form).entries()); return { ...values, rateMin: numeric(values.rateMin), rateAvg: numeric(values.rateAvg), rateMax: numeric(values.rateMax), median: numeric(values.median) }; }
  function validateRate(row) { if (!row.observationDate || !row.wagonType || row.rateMin === null || row.rateAvg === null || row.rateMax === null || !row.sourceName) return 'Заполните дату, вагон, три значения ставки и источник.'; if (row.rateMin > row.rateAvg || row.rateAvg > row.rateMax) return 'Проверьте порядок ставок: минимум <= средняя <= максимум.'; if (row.sourceUrl && !/^https?:\/\//i.test(row.sourceUrl)) return 'Ссылка должна начинаться с http:// или https://.'; return ''; }
  function addRate(row) { const error = validateRate(row); if (error) return error; row.id = 'rate-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7); row.unit = 'RUB_PER_WAGON_DAY_EXCL_VAT'; row.vatIncluded = false; row.status = row.sourceUrl ? 'confirmed' : 'requires-review'; row.receivedAt = new Date().toISOString(); data.rateObservations.push(row); saveData(); return ''; }

  function openModal() { document.getElementById('rate-modal').hidden = false; document.querySelector('#rate-form input[name="observationDate"]').value = today(); document.querySelector('#rate-form input[name="publishedAt"]').value = today(); document.getElementById('form-error').textContent = ''; document.querySelector('#rate-form input[name="rateMin"]').focus(); }
  function closeModal() { document.getElementById('rate-modal').hidden = true; }

  function csvRow(values) { return values.map(function (value) { const text = String(value ?? ''); return /[",\n]/.test(text) ? '"' + text.replace(/"/g, '""') + '"' : text; }).join(','); }
  function download(filename, content, type) { const blob = new Blob([content], { type: type || 'text/plain;charset=utf-8' }); const link = document.createElement('a'); link.href = URL.createObjectURL(blob); link.download = filename; link.click(); URL.revokeObjectURL(link.href); }
  function downloadTemplate() { const headers = 'observationDate,publishedAt,wagonType,regionFrom,regionTo,direction,rateMin,rateAvg,rateMax,median,unit,vatIncluded,sourceName,sourceUrl,evidenceType,evidenceNote,reliability,comment'; download('wagon-rates-template.csv', '\ufeff' + headers + '\n', 'text/csv;charset=utf-8'); }
  function parseCSV(text) { const rows = []; let row = []; let cell = ''; let quoted = false; for (let i = 0; i < text.length; i += 1) { const char = text[i]; const next = text[i + 1]; if (char === '"' && quoted && next === '"') { cell += '"'; i += 1; } else if (char === '"') quoted = !quoted; else if (char === ',' && !quoted) { row.push(cell); cell = ''; } else if ((char === '\n' || char === '\r') && !quoted) { if (char === '\r' && next === '\n') i += 1; row.push(cell); if (row.some(function (item) { return item.trim(); })) rows.push(row); row = []; cell = ''; } else cell += char; } if (cell || row.length) { row.push(cell); rows.push(row); } return rows; }
  function importCSV(text) { const rows = parseCSV(text.replace(/^\ufeff/, '')); if (rows.length < 2) return 'CSV не содержит строк данных.'; const headers = rows[0].map(function (item) { return item.trim(); }); const required = ['observationDate', 'wagonType', 'rateMin', 'rateAvg', 'rateMax', 'sourceName']; const missing = required.filter(function (name) { return !headers.includes(name); }); if (missing.length) return 'В CSV отсутствуют колонки: ' + missing.join(', ') + '.'; const imported = []; const errors = []; rows.slice(1).forEach(function (values, index) { const item = {}; headers.forEach(function (header, position) { item[header] = values[position] || ''; }); item.rateMin = numeric(item.rateMin); item.rateAvg = numeric(item.rateAvg); item.rateMax = numeric(item.rateMax); item.median = numeric(item.median); item.vatIncluded = false; item.unit = 'RUB_PER_WAGON_DAY_EXCL_VAT'; item.status = item.sourceUrl ? 'confirmed' : 'requires-review'; const error = validateRate(item); if (error || !wagonTypes.some(function (wagon) { return wagon.id === item.wagonType; })) errors.push('строка ' + (index + 2) + ': ' + (error || 'неизвестный тип вагона')); else { item.id = 'rate-' + Date.now() + '-' + index; item.receivedAt = new Date().toISOString(); imported.push(item); } }); if (!imported.length) return 'Корректных строк для импорта нет. ' + errors.join(' '); data.rateObservations = data.rateObservations.concat(imported); saveData(); render(); return 'Импортировано строк: ' + imported.length + (errors.length ? '. Ошибки: ' + errors.length + '.' : '.'); }

  function renderNews() {
    const list = document.getElementById('news-list'); const empty = document.getElementById('news-empty'); const query = document.getElementById('news-filter').value.trim().toLowerCase(); const impactFilter = document.getElementById('news-impact-filter').value;
    const rows = data.news.filter(function (news) { const text = [news.title, news.sourceName, news.summary].join(' ').toLowerCase(); return (!query || text.includes(query)) && (!impactFilter || news.impact === impactFilter); }).sort(function (a, b) { return (b.publishedAt || '').localeCompare(a.publishedAt || ''); });
    empty.hidden = rows.length > 0; list.innerHTML = rows.map(function (news) { const impact = { positive: 'Положительное', negative: 'Отрицательное', neutral: 'Нейтральное' }[news.impact]; const status = { new: 'Новая', checked: 'Проверенная', included: 'Включена в отчет' }[news.status] || 'Новая'; return '<article class="list-item"><strong>' + escapeHtml(news.title) + '</strong><small>' + formatDate(news.publishedAt) + ' · ' + escapeHtml(news.sourceName) + ' · ' + impact + ' · ' + status + '</small><p>' + escapeHtml(news.summary || 'Без описания') + '</p><a href="' + escapeHtml(news.sourceUrl) + '" target="_blank" rel="noopener">Открыть источник</a></article>'; }).join('');
  }

  const defaultTasks = ['Найти свежие отраслевые обзоры и отгрузки', 'Загрузить ставки', 'Проверить ссылки', 'Проверить ставки без НДС', 'Проверить регион', 'Проверить направление', 'Сформировать расчет', 'Проверить рекомендации', 'Сформировать отчет', 'Отправить отчет руководителю', 'Отметить задачу выполненной'];
  function renderTasks() {
    const list = document.getElementById('tasks-list'); list.innerHTML = data.tasks.map(function (task, index) { return '<label class="list-item task-row"><input type="checkbox" data-task-index="' + index + '" ' + (task.status === 'done' ? 'checked' : '') + '><span class="' + (task.status === 'done' ? 'task-done' : '') + '"><strong>' + escapeHtml(task.title) + '</strong><small>' + (task.status === 'done' ? 'Выполнена' : 'Запланирована') + '</small></span></label>'; }).join('');
  }

  function seedTasks() { if (!data.tasks.length) { data.tasks = defaultTasks.map(function (title, index) { return { id: 'task-' + index, title, status: 'planned', createdAt: new Date().toISOString() }; }); saveData(); } }
  function latestByWagon(wagonId) { return data.rateObservations.filter(function (row) { return row.status === 'confirmed' && row.wagonType === wagonId; }).sort(function (a, b) { return (b.observationDate || '').localeCompare(a.observationDate || ''); })[0]; }
  function independentSources(wagonId) { const cutoff = new Date(); cutoff.setDate(cutoff.getDate() - 28); return new Set(data.rateObservations.filter(function (row) { return row.status === 'confirmed' && row.wagonType === wagonId && new Date(row.observationDate) >= cutoff; }).map(function (row) { return row.sourceName; })).size; }
  function recommendation() {
    const rows = wagonTypes.map(function (wagon) { const latest = latestByWagon(wagon.id); return latest ? { wagon, latest, trend: trendFor(latest), sourceCount: independentSources(wagon.id) } : null; }).filter(Boolean);
    if (!rows.length) return { title: 'Недостаточно данных для рекомендации', text: 'Добавьте подтвержденные ставки, чтобы система рассчитала динамику.', className: 'recommendation' };
    const winner = rows.slice().sort(function (a, b) { return (b.trend.changePercent || 0) - (a.trend.changePercent || 0); })[0]; const weak = rows.slice().sort(function (a, b) { return (a.trend.changePercent || 0) - (b.trend.changePercent || 0); })[0];
    const liquidity = winner.sourceCount >= 2 && winner.trend.className !== 'trend-down' ? 'Ликвидность предварительно высокая.' : 'Ликвидность требует проверки по спросу, парку и источникам.';
    return { title: 'Продвижение: ' + winner.wagon.name, text: 'Лучшая доступная динамика: ' + winner.trend.label + '. Тип со слабой динамикой: ' + weak.wagon.name + '. ' + liquidity + ' Проверить цену, спрос и изменение доступного парка перед заключением сделки.', className: winner.trend.className === 'trend-down' ? 'recommendation risk' : 'recommendation' };
  }
  function renderRecommendation() { const result = recommendation(); document.getElementById('recommendation-title').textContent = result.title; document.getElementById('recommendation-text').textContent = result.text; document.getElementById('recommendation-box').className = result.className; }
  function reportHtml(mode) { const rows = filteredRows(); const rec = recommendation(); const table = '<table><thead><tr><th>Вагон</th><th>Средняя ставка</th><th>Мин.</th><th>Макс.</th><th>Медиана</th><th>Тренд</th></tr></thead><tbody>' + rows.map(function (row) { const trend = trendFor(row); return '<tr><td>' + escapeHtml(wagonName(row.wagonType)) + '</td><td>' + formatNumber(numeric(row.rateAvg)) + '</td><td>' + formatNumber(numeric(row.rateMin)) + '</td><td>' + formatNumber(numeric(row.rateMax)) + '</td><td>' + formatNumber(numeric(row.median)) + '</td><td>' + escapeHtml(trend.label) + '</td></tr>'; }).join('') + '</tbody></table>';
    const news = data.news.filter(function (item) { return item.status !== 'rejected'; }).map(function (item) { return '<li>' + escapeHtml(item.title) + ' - ' + escapeHtml({ positive: 'Положительное', negative: 'Отрицательное', neutral: 'Нейтральное' }[item.impact] || 'Не указано') + ' <a href="' + escapeHtml(item.sourceUrl) + '">' + escapeHtml(item.sourceName) + '</a></li>'; }).join('');
    return '<h3>' + (mode === 'short' ? 'Краткий отчет руководителя' : 'Подробный отчет аналитика') + '</h3><p>Сформирован: ' + new Date().toLocaleString('ru-RU') + '</p><p><strong>' + escapeHtml(rec.title) + '</strong>. ' + escapeHtml(rec.text) + '</p>' + table + (mode === 'full' ? '<h4>Новости</h4><ul>' + (news || '<li>Новостей нет.</li>') + '</ul><p>Подробный комментарий при сильном падении: проверить период, регион, направление, источники, спрос, парк и ликвидность.</p>' : '');
  }
  function showReport(mode) { const preview = document.getElementById('report-preview'); preview.hidden = false; preview.innerHTML = reportHtml(mode); data.reports.push({ id: 'report-' + Date.now(), createdAt: new Date().toISOString(), mode, contentHtml: preview.innerHTML }); saveData(); }
  function exportJSON() { download('wagon-monitor-backup.json', JSON.stringify(data, null, 2), 'application/json;charset=utf-8'); }
  function importJSON(text) { try { const incoming = JSON.parse(text); if (!incoming || !Array.isArray(incoming.rateObservations) || !Array.isArray(incoming.news)) throw new Error('Неверная структура JSON.'); data = { ...emptyData(), ...incoming, wagonTypes, settings: { ...emptyData().settings, ...(incoming.settings || {}) } }; saveData(); seedTasks(); renderAll(); return ''; } catch (error) { return error.message; } }
  function printReport() { if (document.getElementById('report-preview').hidden) showReport('short'); window.print(); }
  function renderAll() { render(); renderNews(); renderTasks(); renderRecommendation(); renderScheduleStatus(); }

  function bind() {
    document.getElementById('add-rate-button').addEventListener('click', openModal); document.getElementById('close-modal-button').addEventListener('click', closeModal); document.getElementById('cancel-rate-button').addEventListener('click', closeModal);
    document.getElementById('rate-form').addEventListener('submit', function (event) { event.preventDefault(); const error = addRate(formData(event.currentTarget)); document.getElementById('form-error').textContent = error; if (!error) { closeModal(); render(); } });
    ['wagon-filter', 'direction-filter', 'date-from-filter', 'date-to-filter', 'source-filter'].forEach(function (id) { document.getElementById(id).addEventListener('input', render); }); document.getElementById('reset-filters-button').addEventListener('click', function () { ['wagon-filter', 'direction-filter', 'date-from-filter', 'date-to-filter', 'source-filter'].forEach(function (id) { document.getElementById(id).value = ''; }); render(); });
    document.getElementById('download-template-button').addEventListener('click', downloadTemplate); document.getElementById('csv-input').addEventListener('change', function (event) { const file = event.target.files[0]; if (!file) return; const reader = new FileReader(); reader.onload = function () { window.alert(importCSV(reader.result)); event.target.value = ''; }; reader.readAsText(file, 'UTF-8'); }); document.getElementById('chart-metric').addEventListener('change', function () { drawChart(filteredRows()); }); window.addEventListener('resize', function () { drawChart(filteredRows()); }); document.addEventListener('keydown', function (event) { if (event.key === 'Escape') closeModal(); });
    document.getElementById('add-news-button').addEventListener('click', function () { document.getElementById('news-modal').hidden = false; }); document.getElementById('add-task-button').addEventListener('click', function () { document.getElementById('task-modal').hidden = false; }); document.querySelectorAll('[data-close]').forEach(function (button) { button.addEventListener('click', function () { document.getElementById(button.dataset.close).hidden = true; }); }); document.getElementById('news-filter').addEventListener('input', renderNews); document.getElementById('news-impact-filter').addEventListener('change', renderNews); document.getElementById('reset-news-filter').addEventListener('click', function () { document.getElementById('news-filter').value = ''; document.getElementById('news-impact-filter').value = ''; renderNews(); });
    document.getElementById('save-news-button').onclick = function () { const form = document.getElementById('news-form'); const values = {}; form.querySelectorAll('input, select, textarea').forEach(function (field) { if (field.name !== 'wagonTypes') values[field.name] = field.value; }); const selected = Array.from(form.querySelector('[name="wagonTypes"]').selectedOptions).map(function (option) { return option.value; }); if (!values.title || !values.publishedAt || !values.sourceName || !/^https?:\/\//i.test(values.sourceUrl)) { document.getElementById('news-error').textContent = 'Заполните заголовок, дату, источник и ссылку на публикацию.'; return; } if (!selected.length) { document.getElementById('news-error').textContent = 'Выберите хотя бы один тип вагона.'; return; } data.news.push({ ...values, wagonTypes: selected, status: 'new', addedAt: new Date().toISOString() }); saveData(); form.reset(); document.getElementById('news-modal').hidden = true; renderAll(); };
    document.getElementById('task-form').addEventListener('submit', function (event) { event.preventDefault(); const values = Object.fromEntries(new FormData(event.currentTarget).entries()); data.tasks.push({ ...values, id: 'task-' + Date.now(), status: 'planned', createdAt: new Date().toISOString() }); saveData(); event.currentTarget.reset(); document.getElementById('task-modal').hidden = true; renderTasks(); });
    document.getElementById('tasks-list').addEventListener('change', function (event) { const index = Number(event.target.dataset.taskIndex); if (!Number.isInteger(index)) return; data.tasks[index].status = event.target.checked ? 'done' : 'planned'; saveData(); renderTasks(); });
    document.getElementById('short-report-button').addEventListener('click', function () { showReport('short'); }); document.getElementById('full-report-button').addEventListener('click', function () { showReport('full'); }); document.getElementById('print-report-button').addEventListener('click', printReport); document.getElementById('export-json-button').addEventListener('click', exportJSON); document.getElementById('json-input').addEventListener('change', function (event) { const file = event.target.files[0]; if (!file) return; const reader = new FileReader(); reader.onload = function () { const error = importJSON(reader.result); if (error) window.alert(error); event.target.value = ''; }; reader.readAsText(file, 'UTF-8'); });
  }

  loadData(); seedArgusData(); seedTasks(); populateWagonSelects(); bind(); renderAll();
}());

