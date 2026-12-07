type Panel = 'about' | 'process' | 'pricing' | 'cases' | 'faq' | 'documents' | number;
type Props = { onPanel: (panel: Panel) => void; onForm: (service?: string) => void };

function Arrow() {
  return <svg className="arrow" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" /></svg>;
}

const examples = [
  { title: 'Деньги на ближайшие недели', text: 'ДДС и платёжный календарь: поступления, обязательные платежи и остаток. Чтобы заранее видеть, где может не хватить денег.', label: 'Движение денег · пример', rows: [['Поступления', '1 250 000'], ['Платежи', '980 000'], ['Изменение остатка', '+270 000']], foot: 'Условные данные, ₽' },
  { title: 'План рядом с фактом', text: 'Бюджет и фактические показатели в одном отчёте. Отклонения по статьям помогают понять, что требует внимания.', label: 'Выручка · пример', rows: [['План', '1 200 000'], ['Факт', '1 100 000'], ['Отклонение', '−100 000']], foot: 'Условные данные, ₽' },
  { title: 'Решение до расходов', text: 'Сценарная финансовая модель: меняете объём продаж, цену или затраты и сравниваете, как меняется результат.', label: 'Сценарии · пример', rows: [['Базовый', '180 000'], ['Продажи +10%', '240 000'], ['Затраты +10%', '138 000']], foot: 'Условный результат, ₽' },
];

export function ExperimentHome({ onPanel, onForm }: Props) {
  return <>
    <a className="skip-link" href="#main">Перейти к содержанию</a>
    <header className="site-header"><div className="page-wrap header-inner">
      <a href="#top" className="wordmark" aria-label="Наталья Журавлева - на главную">Журавлева. ИИ</a>
      <nav aria-label="Основная навигация"><button type="button" onClick={() => onPanel('about')}>Обо мне</button><a href="#services">Решения</a><a href="#order">Связаться</a></nav>
      <a className="header-contact" href="https://t.me/NATALIA19770712" target="_blank" rel="noopener noreferrer">Написать в Telegram<Arrow /></a>
    </div></header>

    <main id="main" tabIndex={-1}>
      <section id="top" className="main-slide hero-slide experiment-hero" aria-labelledby="hero-title">
        <div className="page-wrap hero-grid"><div className="hero-copy">
          <h1 id="hero-title">Автоматизация<br />управленческой<br />отчётности</h1>
          <p className="hero-role">Наталья Журавлева · финансист и ИИ-разработчик</p>
          <p className="hero-description">Деньги, прибыль и план-факт из ваших данных. Помогаю собственникам видеть картину бизнеса, а финансовым командам - сократить ручную сборку отчётов.</p>
          <div className="hero-actions"><a className="button button-dark" href="https://t.me/NATALIA19770712" target="_blank" rel="noopener noreferrer">Написать в Telegram<Arrow /></a><button className="button button-outline" type="button" onClick={() => onForm()}>Обсудить задачу<Arrow /></button></div>
          <div className="experience-strip" aria-label="Мой опыт"><p><strong>18+ лет</strong><span>финансы и риски</span></p><p><strong>С 2011 года</strong><span>руководила функцией рисков</span></p><button type="button" onClick={() => onPanel('about')}>Подробнее обо мне<Arrow /></button></div>
        </div><div className="hero-portrait"><img src="./portrait-main.jpg" alt="Наталья Журавлева" width={850} height={1280} fetchPriority="high" /></div></div>
      </section>

      <section id="services" className="main-slide services-slide" aria-labelledby="services-title">
        <div className="page-wrap services-content">
          <div className="section-heading"><h2 id="services-title">У каждого решения<br />есть ваша задача</h2><p>Сначала разбираемся, какие цифры нужны. Затем выбираем отчёт, модель или инструмент.</p></div>
          <div className="audience-grid">
            <article><h3>Собственнику бизнеса</h3><p>Понять, куда уходят деньги, что приносит прибыль и хватит ли средств на будущие платежи.</p><p className="audience-output">ДДС · ОПиУ · платёжный календарь</p><button type="button" className="text-button" onClick={() => onForm('ИИ для управленческой отчетности и бюджетов')}>Обсудить отчётность<Arrow /></button></article>
            <article><h3>Финансовой команде</h3><p>Сократить ручные операции, связать бюджет с фактом и проверять сценарии в единой модели.</p><p className="audience-output">Бюджетирование · план-факт · дашборды</p><button type="button" className="text-button" onClick={() => onForm('Финмодели и интерактивные дашборды')}>Обсудить автоматизацию<Arrow /></button></article>
          </div>
          <div className="examples-heading"><h3>Что может быть на вашем экране</h3><p>Демонстрационные эскизы, не клиентские кейсы. Цифры условные.</p></div>
          <div className="example-list">{examples.map(example => <article className="example-row" key={example.title}>
            <div className="example-description"><h3>{example.title}</h3><p>{example.text}</p></div>
            <div className="report-preview" aria-label={example.label}><div className="report-heading">{example.label}<span>₽</span></div><table><tbody>{example.rows.map(([label, value]) => <tr key={label}><th scope="row">{label}</th><td>{value}</td></tr>)}</tbody></table><p>{example.foot}</p></div>
          </article>)}</div>
          <div className="compact-process"><h3>От задачи к рабочему инструменту</h3><ol><li><strong>Разбираем задачу</strong><span>Какие данные есть и какое решение нужно принять.</span></li><li><strong>Собираю прототип</strong><span>Показываю структуру и проверяем её на ваших данных.</span></li><li><strong>Проверяем и запускаем</strong><span>Сверяем показатели. Передаю инструмент и инструкцию.</span></li></ol></div>
          <div className="offer-prices"><p><strong>Финмодели и дашборды</strong><span>от 45 000 ₽</span></p><p><strong>Отчётность и бюджеты</strong><span>от 65 000 ₽</span></p><button type="button" className="text-button" onClick={() => onPanel('pricing')}>Все услуги и цены<Arrow /></button></div>
          <p className="other-services">Также создаю сайты, Telegram-ботов и ИИ-инструменты под конкретную задачу. <button type="button" onClick={() => onPanel('pricing')}>Посмотреть варианты</button></p>
        </div>
      </section>

      <section id="order" className="main-slide contact-slide" aria-labelledby="contact-title">
        <div className="page-wrap contact-content">
          <div className="contact-heading"><h2 id="contact-title">Начнём с того,<br />что не получается</h2><p>За 15 минут обсудим вашу задачу и имеющиеся данные. Я предложу следующий шаг; формат, стоимость и сроки согласуем до начала работы.</p><a className="button button-dark" href="https://t.me/NATALIA19770712" target="_blank" rel="noopener noreferrer">Написать мне<Arrow /></a><button type="button" className="text-button contact-form-link" onClick={() => onForm()}>Или заполнить форму<Arrow /></button></div>
          <div className="contact-aside"><a className="contact-email" href="mailto:zhurnatalia@mail.ru">zhurnatalia@mail.ru<Arrow /></a><div className="visible-faq"><h3>Что подготовить?</h3><p>Коротко опишите задачу, текущие отчёты и источники данных. Конфиденциальные файлы обсудим отдельно.</p><h3>Нужно ли готовое ТЗ?</h3><p>Нет. Помогу сформулировать задачу и предложу структуру решения.</p></div><button type="button" className="text-button" onClick={() => onPanel('faq')}>Другие вопросы<Arrow /></button></div>
        </div>
        <footer className="page-wrap site-footer"><p>© {new Date().getFullYear()} Наталья Журавлева<br />Самозанятая · ИНН 330507253817</p><button type="button" className="text-button" onClick={() => onPanel('documents')}>Документы и реквизиты<Arrow /></button><a href="#top" className="text-button">Наверх<Arrow /></a></footer>
      </section>
    </main>
  </>;
}
