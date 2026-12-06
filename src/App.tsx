import { useRef, useState, type FormEvent } from "react";
import { legalDocuments } from './legal';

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

export default function App() {
  const [service, setService] = useState("Не уверен(а), нужна консультация");
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [text, setText] = useState("");
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState<"idle" | "sending" | "accepted" | "invalid" | "error">("idle");
  const [sendingChannel, setSendingChannel] = useState<'email' | 'telegram'>('email');

  const submitting = useRef(false);
  const lastRequest = useRef<{ payload: string; id: string } | null>(null);

  const pick = (t: string) => {
    setService(t);
    document.getElementById("order")?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
    document.getElementById('lead-name')?.focus({ preventScroll: true });
  };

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

  return (
    <div className="min-h-screen bg-background font-sans text-foreground">
      <a className="skip-link" href="#main">Перейти к содержанию</a>
      <header className="sticky top-0 z-20 border-b border-border bg-background/85 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3">
          <a href="#top" className="font-display text-sm font-bold tracking-tight">ЖУРАВЛЕВА<span className="text-accent">.</span>AI</a>
          <nav className="hidden gap-6 text-sm text-muted-foreground md:flex">
            <a href="#services" className="hover:text-foreground">Услуги</a>
            <a href="#cases" className="hover:text-foreground">Кейсы</a>
            <a href="#pricing" className="hover:text-foreground">Цены</a>
            <a href="#faq" className="hover:text-foreground">Вопросы</a>
          </nav>
          <a href="#order" className="rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90">Обсудить задачу</a>
        </div>
      </header>

      <main id="main" tabIndex={-1}>
      <section id="top" className="mx-auto grid max-w-6xl gap-10 px-5 py-16 md:grid-cols-[1.3fr_1fr] md:py-24">
        <div className="min-w-0">
          <p className="mb-5 inline-block rounded-full border border-border bg-card px-3 py-1 text-xs text-muted-foreground">Самозанятая (НПД) · официальные чеки для юрлиц и ИП</p>
          <h1 className="font-display text-4xl font-bold leading-[1.1] tracking-tight md:text-5xl">ИИ-разработка и финансовые системы <span className="text-accent">для бизнеса</span></h1>
          <p className="mt-6 max-w-xl text-lg text-muted-foreground">Собираю сайты, дашборды, финмодели, Telegram-ботов и ИИ-агентов для отчетности и бюджетов - в 3–5 раз быстрее классической разработки.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#order" className="rounded-full bg-primary px-6 py-3 font-medium text-primary-foreground hover:bg-primary/90">Заказать разработку</a>
            <a href="#cases" className="rounded-full border border-border bg-card px-6 py-3 font-medium hover:bg-secondary">Смотреть кейсы</a>
          </div>
          <dl className="mt-12 grid grid-cols-3 gap-4 border-t border-border pt-6">
            {[["18+ лет", "в экономике, финансах и управлении рисками"], ["от 2 дней", "до первого прототипа"], ["100%", "кода и доступов - ваши"]].map(([a, b]) => (
              <div key={a}><dt className="font-display text-xl font-bold md:text-2xl">{a}</dt><dd className="mt-1 text-xs text-muted-foreground md:text-sm">{b}</dd></div>
            ))}
          </dl>
        </div>
        <div className="relative mx-auto w-full max-w-sm">
          <div className="absolute -inset-3 rotate-3 rounded-3xl bg-accent/40" />
          <img src={`${import.meta.env.BASE_URL}photo.gpg.jpg`} alt="Наталья Журавлева" width={400} height={500} fetchPriority="high" className="relative aspect-[4/5] w-full rounded-3xl object-cover object-top shadow-xl" />
          <div className="absolute -bottom-5 left-5 right-5 rounded-2xl border border-border bg-card px-4 py-3 shadow-lg">
            <p className="font-semibold">Наталья Журавлева</p>
            <p className="text-sm text-muted-foreground">Финансист и ИИ-разработчик</p>
          </div>
        </div>
      </section>

      <section id="services" className="bg-primary py-20 text-primary-foreground">
        <div className="mx-auto max-w-6xl px-5">
          <h2 className="font-display text-3xl font-bold">Чем я могу помочь</h2>
          <p className="mt-3 max-w-2xl opacity-70">Задачи на стыке финансов, управленческого учета и быстрой ИИ-разработки.</p>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {services.map((s) => (
              <div key={s.n} className="rounded-2xl border border-primary-foreground/15 p-6">
                <span className="font-display text-accent">{s.n}</span>
                <h3 className="mt-3 text-xl font-semibold">{s.t}</h3>
                <p className="mt-3 text-sm opacity-75">{s.d}</p>
                <p className="mt-5 text-sm font-medium text-accent">{s.f}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="cases" className="mx-auto max-w-6xl px-5 py-20">
        <h2 className="font-display text-3xl font-bold">Кейсы</h2>
        <p className="mt-3 text-muted-foreground">Задача → решение → результат.</p>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {cases.map((c) => (
            <article key={c.t} className="rounded-2xl border border-border bg-card p-6">
              <span className="rounded-full bg-secondary px-3 py-1 text-xs font-medium">{c.tag}</span>
              <h3 className="mt-4 text-lg font-semibold">{c.t}</h3>
              <p className="mt-4 text-sm text-muted-foreground"><b className="text-foreground">Было:</b> {c.before}</p>
              <p className="mt-2 text-sm text-muted-foreground"><b className="text-foreground">Стало:</b> {c.after}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="border-y border-border bg-secondary/50 py-20">
        <div className="mx-auto max-w-6xl px-5">
          <h2 className="font-display text-3xl font-bold">Как проходит работа</h2>
          <ol className="mt-10 grid gap-5 md:grid-cols-4">
            {steps.map((s, i) => (
              <li key={s.t} className="rounded-2xl bg-card p-6">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gold-soft font-display text-sm font-bold text-accent-foreground">{i + 1}</span>
                <h3 className="mt-4 font-semibold">{s.t}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{s.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="pricing" className="mx-auto max-w-6xl px-5 py-20">
        <h2 className="font-display text-3xl font-bold">Стоимость и сроки</h2>
        <p className="mt-3 max-w-2xl text-muted-foreground">Точная цена фиксируется после 15-минутного разбора. Нажмите на услугу, чтобы сразу оставить запрос.</p>
        <div className="mt-10 grid gap-4 md:grid-cols-2">
          {prices.map((p) => (
            <button key={p.t} type="button" onClick={() => pick(p.t)} className={`relative grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 rounded-2xl border bg-card p-5 text-left transition hover:-translate-y-0.5 hover:shadow-md ${p.hot ? "border-accent ring-2 ring-accent/40" : "border-border"}`}>
              {p.hot && <span className="absolute -top-3 left-5 rounded-full bg-accent px-3 py-0.5 text-xs font-semibold text-accent-foreground">Чаще всего заказывают</span>}
              <div className="min-w-0">
                <h3 className="font-semibold">{p.t}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{p.d}</p>
              </div>
              <div className="shrink-0 text-right">
                <p className="font-display font-bold">{p.p}</p>
                <p className="text-xs text-muted-foreground">{p.time}</p>
              </div>
            </button>
          ))}
        </div>
        <p className="mt-6 text-sm text-muted-foreground">Работа по договору (НПД, 422-ФЗ): после оплаты - официальный чек из «Мой налог». Без НДС.</p>
      </section>

      <section className="bg-primary py-20 text-primary-foreground">
        <div className="mx-auto max-w-6xl px-5">
          <h2 className="font-display text-3xl font-bold">Почему со мной проще</h2>
          <div className="mt-10 grid gap-5 md:grid-cols-2">
            {reasons.map((r) => (
              <div key={r.t} className="rounded-2xl border border-primary-foreground/15 p-6">
                <h3 className="text-lg font-semibold text-accent">{r.t}</h3>
                <p className="mt-2 text-sm opacity-80">{r.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-20">
        <h2 className="font-display text-3xl font-bold">Отзывы</h2>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {reviews.map((r) => (
            <figure key={r.a} className="rounded-2xl border border-border bg-card p-6">
              <blockquote className="text-sm">«{r.q}»</blockquote>
              <figcaption className="mt-4 text-xs text-muted-foreground">- {r.a}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section id="faq" className="mx-auto max-w-3xl px-5 pb-20">
        <h2 className="font-display text-3xl font-bold">Частые вопросы</h2>
        <div className="mt-8 divide-y divide-border rounded-2xl border border-border bg-card">
          {faq.map((f) => (
            <details key={f.q} className="group p-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium">{f.q}<span className="shrink-0 text-accent transition group-open:rotate-45">+</span></summary>
              <p className="mt-3 text-sm text-muted-foreground">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <section id="order" className="border-t border-border bg-secondary/50 py-20">
        <div className="mx-auto max-w-2xl px-5">
          <h2 className="font-display text-3xl font-bold">Обсудить задачу</h2>
          <p className="mt-3 text-muted-foreground">Опишите задачу в двух словах - отвечу в течение дня.</p>
          <p className="mt-3 text-sm text-muted-foreground">Заполните форму и выберите, куда отправить заявку Наталье: на почту или в Telegram.</p>
          {!LEADS_ENABLED && <p id="form-note" className="form-note mt-6">{PREVIEW ? 'Это предпросмотр. Автоматическая отправка пока не подключена.' : 'Автоматическая отправка временно недоступна. Напишите на почту по ссылке ниже.'}</p>}
          <form className="mt-8 grid gap-4 rounded-2xl bg-card p-6 shadow-sm" onSubmit={submitLead} aria-busy={status === "sending"} aria-describedby={!LEADS_ENABLED ? 'form-note' : undefined}>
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
                <textarea id="lead-task" name="task" rows={4} maxLength={2000} value={text} onChange={(e) => setText(e.target.value)} className="rounded-lg border border-input bg-background px-3 py-2 font-normal" />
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
        </div>
      </section>
      </main>
      <footer className="mx-auto max-w-6xl space-y-3 px-5 py-8 text-center text-xs text-muted-foreground">
        <p>© {new Date().getFullYear()} Наталья Журавлева · Плательщик налога на профессиональный доход (самозанятый, 422-ФЗ)</p>
        <p>ИНН: {INN} · Email: <a className="underline" href={`mailto:${EMAIL}`}>{EMAIL}</a> · Telegram-канал: <a className="underline" href={`https://t.me/${TELEGRAM_CHANNEL}`} target="_blank" rel="noopener noreferrer">@{TELEGRAM_CHANNEL}</a></p>
        <p>Информация на сайте не является публичной офертой (ст. 437 ГК РФ).</p>
        <nav className="legal-links" aria-label="Документы">
          {legalDocuments.map(doc => <a key={doc.id} href={`./legal/${doc.id}.html`} target="_blank" rel="noopener">{doc.label}</a>)}
        </nav>
      </footer>
    </div>
  );
}
