import { useEffect, useRef, useState, type FormEvent } from "react";
import { legalDocuments } from './legal';
import { Modal } from './Modal';

const EMAIL = "zhurnatalia@mail.ru";
const TELEGRAM_CHANNEL = "NATALIA19770712";
const INN = "330507253817";
const CONSENT_VERSION = "lead-contact-v1";
const PREVIEW = import.meta.env.VITE_PREVIEW === "true";
const LEADS_ENABLED = import.meta.env.VITE_LEADS_ENABLED === "true" && !PREVIEW;

const services = [
  { n: "01", t: "Финансы, дашборды и ИИ для бюджетов", d: "Автоматизация управленческой отчетности (ДДС, ОПиУ, Баланс), интерактивные веб-дашборды, финмодели и ИИ-ассистенты для план-факт анализа.", f: "Вместо громоздких ручных таблиц" },
  { n: "02", t: "Telegram-боты и ИИ-агенты", d: "Боты для заявок и ответов по регламентам, ИИ-агенты с интеграцией в Google Таблицы, CRM и базы знаний.", f: "Снимают рутину с сотрудников 24/7" },
  { n: "03", t: "Вайб-кодинг: прототипы, сайты и сервисы", d: "От кликабельного прототипа за 1–2 дня до лендинга, калькулятора стоимости или веб-приложения под ключ.", f: "Быстрый запуск без долгого ТЗ" },
];

const cases = [
  { tag: "Дашборд", t: "Управленческая отчетность для торговой компании", before: "ДДС и ОПиУ собирались вручную 3 дня в месяц", after: "Автосборка за 10 минут, план-факт в браузере" },
  { tag: "Telegram-бот", t: "Бот приема заявок для сервисной компании", before: "Заявки терялись в чатах менеджеров", after: "Все заявки в одной таблице, ответ клиенту за минуту" },
  { tag: "Финмодель", t: "Инвестиционная модель нового направления", before: "Решение откладывалось из-за спорных цифр", after: "Сценарии и юнит-экономика на одном экране" },
];

const prices = [
  { t: "Эскизы и кликабельные прототипы", d: "Визуализация концепции и структуры для теста идеи", p: "от 10 000 ₽", time: "1–2 дня" },
  { t: "Лендинги и веб-калькуляторы", d: "Адаптивный сайт под ключ с публикацией и настройкой заявок", p: "от 20 000 ₽", time: "от 3 дней", hot: true },
  { t: "Telegram-боты и ИИ-ассистенты", d: "Прием заявок, консультации, ответы по базе знаний", p: "от 25 000 ₽", time: "от 5 дней" },
  { t: "Многостраничные сайты и веб-сервисы", d: "Личные кабинеты, интеграции с таблицами и API", p: "от 40 000 ₽", time: "от 2 недель" },
  { t: "ИИ-агенты в бизнес-процессах", d: "Обработка документов, сверка данных, таблицы и CRM", p: "от 45 000 ₽", time: "от 1 недели" },
  { t: "Финмодели и интерактивные дашборды", d: "Юнит-экономика, инвестмодели, наглядные дашборды", p: "от 45 000 ₽", time: "от 1 недели" },
  { t: "ИИ для управленческой отчетности и бюджетов", d: "Автосборка отчетности, план-факт, бюджетирование", p: "от 65 000 ₽", time: "от 2 недель" },
];

const reasons = [
  { t: "Понимаю экономику и цифры", d: "18+ лет в экономике, финансах и управлении рисками. Опыт в лизинге, оценке проектов и управленческом учете." },
  { t: "Скорость вайб-кодинга", d: "ИИ-инструменты разработки позволяют показать рабочий прототип за дни, а не месяцы." },
  { t: "Официально по договору", d: "Самозанятая (НПД): чек из «Мой налог» для бухгалтерии юрлиц и ИП, без НДС." },
  { t: "Результат принадлежит вам", d: "Передаю код, доступы и инструкцию. Вы не привязаны к подрядчику." },
];

const steps = [
  { t: "Разбор задачи", d: "15 минут созвона или переписки: цель, сроки, бюджет" },
  { t: "Прототип", d: "За 1–2 дня показываю, как это будет выглядеть и работать" },
  { t: "Доработка", d: "Вносим правки, подключаем данные и интеграции" },
  { t: "Запуск", d: "Публикация, передача доступов и короткое обучение" },
];

const reviews = [
  { q: "Наталья сразу поняла, какие цифры нам нужны. Дашборд заменил три таблицы и еженедельные созвоны.", a: "Финансовый директор, дистрибуция" },
  { q: "Бот для заявок запустили за неделю. Менеджеры наконец перестали терять клиентов.", a: "Владелец сервисной компании" },
  { q: "Финмодель помогла защитить проект перед инвесторами - всё прозрачно и по сценариям.", a: "Основатель стартапа" },
];

const faq = [
  { q: "Нужно ли техническое задание?", a: "Нет. Достаточно описать задачу своими словами - структуру и прототип я предложу сама." },
  { q: "Что, если понадобятся правки?", a: "Правки в рамках согласованной задачи включены в стоимость. Новые функции оцениваются отдельно." },
  { q: "Как проходит оплата?", a: "Обычно 50% предоплата и 50% после сдачи. Крупные проекты - по этапам." },
  { q: "Кому принадлежит результат?", a: "Вам: передаю код, доступы и все материалы проекта." },
  { q: "Можно ли работать с юрлицом?", a: "Да, по договору. После оплаты вы получаете официальный чек для бухгалтерии." },
];


function Arrow({ down = false, up = false }: { down?: boolean; up?: boolean }) {
  return <svg className={down ? 'arrow arrow-down' : up ? 'arrow arrow-up' : 'arrow'} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" /></svg>;
}

export default function App() {
  const [previewPortrait, setPreviewPortrait] = useState<'second' | 'third'>('second');
  useEffect(() => {
    if (!PREVIEW) return;
    const second = new URLSearchParams(window.location.search).get('portrait') !== 'third';
    setPreviewPortrait(second ? 'second' : 'third');
    document.title = `${second ? 'Второе' : 'Третье'} фото - Наталья Журавлева`;
  }, []);
  const [service, setService] = useState("Не уверен(а), нужна консультация");
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [text, setText] = useState("");
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState<"idle" | "sending" | "accepted" | "invalid" | "error">("idle");
  const [sendingChannel, setSendingChannel] = useState<'email' | 'telegram'>('email');

  const submitting = useRef(false);
  const lastRequest = useRef<{ payload: string; id: string } | null>(null);


  const [panel, setPanel] = useState<'about' | 'process' | 'pricing' | 'cases' | 'faq' | 'documents' | number | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const openForm = (chosenService?: string) => {
    if (chosenService) setService(chosenService);
    setPanel(null);
    setFormOpen(true);
  };
  const pick = (title: string) => openForm(title);
  useEffect(() => {
    if (formOpen) document.getElementById('lead-name')?.focus({ preventScroll: true });
  }, [formOpen]);

  async function submitLead(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!LEADS_ENABLED) return;
    if (submitting.current) return;
    const submitter = (event.nativeEvent as SubmitEvent).submitter;
    const delivery = submitter instanceof HTMLButtonElement && submitter.value === 'telegram' ? 'telegram' : 'email';
    if (!consent || !name.trim() || !contact.trim()) {
      setStatus("invalid");
      return;
    }

    const payload = {
      service, name: name.trim(), contact: contact.trim(), text: text.trim(),
      consent, consentVersion: CONSENT_VERSION, delivery,
    };
    const serialized = JSON.stringify(payload);
    if (lastRequest.current?.payload !== serialized) {
      lastRequest.current = { payload: serialized, id: crypto.randomUUID() };
    }

    submitting.current = true;
    setSendingChannel(delivery);
    setStatus("sending");
    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payload, id: lastRequest.current.id }),
        signal: AbortSignal.timeout(15000),
      });
      const result = await response.json();
      if (!response.ok || result.accepted !== true) throw new Error("Lead was not accepted");
      lastRequest.current = null;
      setName("");
      setContact("");
      setText("");
      setConsent(false);
      setStatus("accepted");
    } catch {
      setStatus("error");
    } finally {
      submitting.current = false;
    }
  }


  const priceList = (items: typeof prices) => <div className="price-list">
    {items.map(p => <button key={p.t} type="button" onClick={() => pick(p.t)} className="price-row">
      <span><h3>{p.t}</h3><span className="detail-copy">{p.d}</span></span>
      <span className="price-meta"><strong>{p.p}</strong><span>{p.time}</span><span className="price-action">Выбрать услугу</span></span>
    </button>)}
  </div>;
  const panelTitle = typeof panel === 'number' ? services[panel].t : ({
    about: 'Обо мне', process: 'Как проходит работа', pricing: 'Стоимость и сроки', cases: 'Кейсы и отзывы',
    faq: 'Вопросы и ответы', documents: 'Документы и реквизиты',
  }[panel ?? 'about']);

  return <div className="site">
    <a className="skip-link" href="#main">Перейти к содержанию</a>
    <header className="site-header">
      <div className="page-wrap header-inner">
        <a href="#top" className="wordmark" aria-label="Наталья Журавлева - на главную">Журавлева. AI</a>
        <nav aria-label="Основная навигация">
          <button type="button" onClick={() => setPanel('about')}>Обо мне</button><a href="#services">Услуги</a><a href="#order">Связаться</a>
        </nav>
        <button type="button" className="header-contact" onClick={() => openForm()}>Обсудить задачу<Arrow /></button>
      </div>
    </header>
    <main id="main" tabIndex={-1}>
      <section id="top" className="main-slide hero-slide" aria-labelledby="hero-title">
        <div className="page-wrap hero-grid">
          <div className="hero-copy">
            <h1 id="hero-title">Наталья<br />Журавлева</h1>
            <p className="hero-role">Финансист и ИИ-разработчик</p>
            <p className="hero-description">Создаю сайты, финансовые системы и ИИ-инструменты для бизнеса.</p>
            <p className="hero-experience"><strong>18+ лет</strong> в экономике, финансах<br className="desktop-break" /> и управлении рисками.</p>
            <div className="hero-actions">
              <button type="button" className="button button-dark" onClick={() => openForm()}>Обсудить задачу<Arrow /></button>
              <button type="button" className="button button-outline" onClick={() => setPanel('about')}>Обо мне<Arrow /></button>
            </div>
          </div>
          <div className="hero-portrait">
            <img src={`./${PREVIEW && previewPortrait === 'third' ? 'portrait-main.jpg' : 'portrait-second.jpg'}`} alt="Наталья Журавлева" width={previewPortrait === 'second' ? 841 : 850} height={1280} fetchPriority="high" />
          </div>
        </div>
        <a href="#services" className="slide-next page-wrap"><span>Что я предлагаю</span><Arrow down /></a>
      </section>

      <section id="services" className="main-slide services-slide" aria-labelledby="services-title">
        <div className="page-wrap services-content">
          <div className="section-heading"><h2 id="services-title">Решения для<br />вашего бизнеса</h2><p>От финансовой модели<br />до работающего сайта и бота.</p></div>
          <div className="service-list">
            {[
              ['Финансы и дашборды', 'Отчётность, бюджетирование и финансовые модели.', 'от 45 000 ₽'],
              ['Боты и ИИ-агенты', 'Заявки, ответы клиентам и автоматизация процессов.', 'от 25 000 ₽'],
              ['Сайты и веб-сервисы', 'Прототипы, лендинги и инструменты под вашу задачу.', 'от 10 000 ₽'],
            ].map(([title, description, price], index) => <button key={title} type="button" className="service-row"
              onClick={() => setPanel(index)} aria-label={`Подробнее: ${title}`}>
              <span className="service-title">{title}</span>
              <span className="service-description">{description}</span>
              <span className="service-price">{price}</span><Arrow />
            </button>)}
          </div>
          <div className="service-more">
            <button type="button" className="text-button" onClick={() => setPanel('pricing')}>Все цены и сроки<Arrow /></button>
            <button type="button" className="text-button" onClick={() => setPanel('cases')}>Кейсы и отзывы<Arrow /></button>
            <button type="button" className="text-button" onClick={() => setPanel('process')}>Как проходит работа<Arrow /></button>
          </div>
        </div>
      </section>

      <section id="order" className="main-slide contact-slide" aria-labelledby="contact-title">
        <div className="page-wrap contact-content">
          <div className="contact-heading"><h2 id="contact-title">Начнём<br />с вашей задачи.</h2><p>Расскажите, что хотите сделать.<br />Обсудим решение, сроки и стоимость.</p>
            <button type="button" className="button button-dark" onClick={() => openForm()}>Оставить заявку<Arrow /></button>
          </div>
          <div className="contact-aside">
            <a className="contact-email" href={`mailto:${EMAIL}`}>{EMAIL}<Arrow /></a>
            <a className="contact-channel" href={`https://t.me/${TELEGRAM_CHANNEL}`} target="_blank" rel="noopener noreferrer">Мой Telegram-канал<Arrow /><span>@{TELEGRAM_CHANNEL}</span></a>
            <button type="button" className="text-button" onClick={() => setPanel('faq')}>Вопросы и ответы<Arrow /></button>
          </div>
        </div>
        <footer className="page-wrap site-footer">
          <p>© {new Date().getFullYear()} Наталья Журавлева<br />Самозанятая · ИНН {INN}</p>
          <button type="button" className="text-button" onClick={() => setPanel('documents')}>Документы и реквизиты<Arrow /></button>
          <a href="#top" className="text-button">Наверх<Arrow up /></a>
        </footer>
      </section>
    </main>

    <Modal open={panel !== null} id="details" title={panelTitle} onClose={() => setPanel(null)}>
      {typeof panel === 'number' && <div className="service-detail">
        <p className="dialog-intro">{services[panel].d}</p>
        {priceList(([ [5, 6], [2, 4], [0, 1, 3] ][panel]).map(i => prices[i]))}
        <p className="detail-copy">Выберите услугу, чтобы обсудить вашу задачу.</p>
      </div>}
      {panel === 'pricing' && <section id="pricing">
        <p className="dialog-intro">Точная стоимость фиксируется после разбора задачи. Выберите услугу, чтобы оставить запрос.</p>
        {priceList(prices)}
        <p className="detail-copy">Работа по договору. После оплаты - официальный чек из «Мой налог». Без НДС.</p>
      </section>}
      {panel === 'about' && <div className="about-detail">
        <div className="about-story">
          <img className="about-portrait" src="./portrait-about.png" alt="Наталья Журавлева" width={851} height={1280} loading="lazy" />
          <p>18+ лет в экономике, финансах и управлении рисками.</p>
          <p>С 2011 года руководила функцией рисков группы с лизинговым портфелем свыше 2,5 трлн рублей. Построила систему управления рисками и внутреннего контроля, руководила командой более 15 человек, была членом комитетов по принятию решений по сделкам и по управлению активами и пассивами. Взаимодействовала с советом директоров и комитетами при совете.</p>
          <p>Внедрила управление активами и пассивами на уровне группы. Использовала стресс-тесты для оценки финансовой устойчивости, контролировала ликвидность и ковенанты.</p>
          <p>Сегодня применяю этот опыт в работе с финансовыми моделями: в собственных проектах с помощью ИИ собираю бюджеты и управленческие отчёты, чтобы сравнивать сценарии и разбирать отклонения.</p>
          <p>Собираю с помощью ИИ в Google Таблицах отчёт о движении денежных средств (ОДДС) и отчёт о прибылях и убытках (ОПиУ). Использую ИИ для подготовки формул и обработки исходных операций, сверяю итоговые показатели с базой.</p>
          <p>Строю бюджеты на драйверах и дашборды для план-факт анализа. В модели можно изменить предпосылки и посмотреть, как изменится результат.</p>
          <p>Использую ChatGPT, Claude, Gemini, Claude Code и Codex. С помощью вайб-кодинга создаю прототипы инструментов под конкретную финансовую задачу.</p>
        </div>
        <h3 className="dialog-subheading">Что важно в работе со мной</h3>
        <div className="detail-list">{reasons.slice(1).map(r => <article key={r.t}><h4>{r.t}</h4><p>{r.d}</p></article>)}</div>
        <button type="button" className="button button-dark about-cta" onClick={() => openForm()}>Обсудить задачу<Arrow /></button>
      </div>}
      {panel === 'process' && <div className="process-detail">
        <p className="dialog-intro">Сначала разбираем задачу и согласовываем результат, затем переходим к прототипу и запуску.</p>
        <ol className="steps-list">{steps.map(s => <li key={s.t}><h3>{s.t}</h3><p>{s.d}</p></li>)}</ol>
        <button type="button" className="button button-dark" onClick={() => openForm()}>Обсудить задачу<Arrow /></button>
      </div>}
      {panel === 'cases' && <section id="cases">
        <div className="detail-list">{cases.map(c => <article key={c.t}><p className="detail-copy">{c.tag}</p><h3>{c.t}</h3><p><b>Было:</b> {c.before}</p><p><b>Стало:</b> {c.after}</p></article>)}</div>
        <h3 className="dialog-subheading">Отзывы</h3>
        <div className="review-list">{reviews.map(r => <figure key={r.a}><blockquote>«{r.q}»</blockquote><figcaption>{r.a}</figcaption></figure>)}</div>
      </section>}
      {panel === 'faq' && <section id="faq" className="faq-list">
        {faq.map(f => <details key={f.q}><summary>{f.q}<Arrow down /></summary><p>{f.a}</p></details>)}
      </section>}
      {panel === 'documents' && <div>
        <p className="dialog-intro">Наталья Журавлева</p>
        <p>Плательщик налога на профессиональный доход (самозанятая).</p>
        <p className="document-inn">ИНН {INN}</p>
        <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
        <nav className="document-links" aria-label="Документы">{legalDocuments.map(doc => <a key={doc.id} href={`./legal/${doc.id}.html`} target="_blank" rel="noopener">{doc.label}<Arrow /></a>)}</nav>
        <p className="detail-copy">Информация на сайте не является публичной офертой.</p>
      </div>}
    </Modal>

    <Modal open={formOpen} id="application" title="Обсудить задачу" onClose={() => setFormOpen(false)}>
      <p className="dialog-intro">Заполните форму и выберите, куда отправить заявку Наталье: на почту или в Telegram.</p>
      {!LEADS_ENABLED && <p id="form-note" className="form-note">{PREVIEW ? 'Это предпросмотр. Отправка заявок здесь отключена.' : 'Автоматическая отправка временно недоступна. Напишите на почту по ссылке ниже.'}</p>}
      <form className="lead-form" onSubmit={submitLead} aria-busy={status === "sending"} aria-describedby={!LEADS_ENABLED ? 'form-note' : undefined}>
            <fieldset disabled={status === "sending"} className="grid min-w-0 gap-4">
              <label className="grid gap-1 text-sm font-medium">Услуга
                <select value={service} onChange={(e) => setService(e.target.value)} className="rounded-lg border border-input bg-background px-3 py-2 font-normal">
                  <option>Не уверен(а), нужна консультация</option>
                  {prices.map((p) => <option key={p.t}>{p.t}</option>)}
                </select>
              </label>
              <label className="grid gap-1 text-sm font-medium">Имя
                <input id="lead-name" name="name" required maxLength={100} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} className="rounded-lg border border-input bg-background px-3 py-2 font-normal" />
              </label>
              <label className="grid gap-1 text-sm font-medium">Почта, телефон или Telegram
                <input name="contact" required maxLength={120} value={contact} onChange={(e) => setContact(e.target.value)} className="rounded-lg border border-input bg-background px-3 py-2 font-normal" />
              </label>
              <div className="grid gap-1 text-sm font-medium">
                <label htmlFor="lead-task">Задача</label>
                <textarea id="lead-task" name="task" rows={3} maxLength={2000} value={text} onChange={(e) => setText(e.target.value)} className="rounded-lg border border-input bg-background px-3 py-2 font-normal" />
              </div>
              <label className="flex items-start gap-2 text-sm">
                <input type="checkbox" required checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-1" />
                <span className="legal-inline">Я даю <a href="./legal/consent.html" target="_blank" rel="noopener">согласие на обработку персональных данных</a> в соответствии с <a href="./legal/privacy.html" target="_blank" rel="noopener">Политикой конфиденциальности</a> (152-ФЗ).</span>
              </label>
              <div className="contact-buttons">
                <button type="submit" name="delivery" value="email" disabled={!LEADS_ENABLED || status === "sending"} className="contact-button">{status === 'sending' && sendingChannel === 'email' ? 'Отправляем…' : 'Отправить на почту'}</button>
                <button type="submit" name="delivery" value="telegram" disabled={!LEADS_ENABLED || status === "sending"} className="contact-button">{status === 'sending' && sendingChannel === 'telegram' ? 'Отправляем…' : 'Отправить в Telegram'}</button>
              </div>
            </fieldset>
            {status === "accepted" && <p role="status" className="text-sm">Заявка принята. Я отвечу по указанному контакту.</p>}
            {status === "invalid" && <p role="alert" className="text-sm">Укажите имя и контакт и отметьте согласие.</p>}
            {status === "error" && <p role="alert" className="text-sm">Не удалось подтвердить приём заявки. Повторите попытку или напишите напрямую.</p>}
            <p className="text-center text-xs text-muted-foreground">Прямая почта: <a className="underline" href={`mailto:${EMAIL}`}>{EMAIL}</a></p>
          </form>
    </Modal>
  </div>;
}
