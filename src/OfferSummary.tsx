type Props = { onChoose: (service: string) => void };

export function AudienceOffers({ onChoose }: Props) {
  return <div className="audience-offers">
    <article><h3>Собственнику бизнеса</h3><p>Понять, куда уходят деньги, что приносит прибыль и хватит ли средств на будущие платежи.</p><p className="offer-tools">ДДС · ОПиУ · платёжный календарь</p><button className="text-button" onClick={() => onChoose('AI для управленческой отчетности и бюджетов')}>Обсудить отчётность <svg className="arrow" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" /></svg></button></article>
    <article><h3>Финансовой команде</h3><p>Сократить ручную сборку отчётов, связать бюджет с фактом и сравнивать сценарии в одной модели.</p><p className="offer-tools">Бюджетирование · план-факт · дашборды</p><button className="text-button" onClick={() => onChoose('Финмодели и интерактивные дашборды')}>Обсудить автоматизацию <svg className="arrow" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" /></svg></button></article>
  </div>;
}

export function VisibleExamples() {
  return <div className="visible-examples">
    <h3>Что вы получите</h3>
    <p className="examples-note">Эскизы возможных отчётов. Цифры условные, это не клиентские кейсы.</p>
    <div className="example-grid">
      <article><h4>Деньги под контролем</h4><p>Поступления, платежи и остаток в одном отчёте.</p><dl><div><dt>Поступления</dt><dd>1 250 000 ₽</dd></div><div><dt>Платежи</dt><dd>980 000 ₽</dd></div><div><dt>Изменение остатка</dt><dd>+270 000 ₽</dd></div></dl></article>
      <article><h4>План рядом с фактом</h4><p>Отклонения по статьям, которые требуют внимания.</p><dl><div><dt>План выручки</dt><dd>1 200 000 ₽</dd></div><div><dt>Факт</dt><dd>1 100 000 ₽</dd></div><div><dt>Отклонение</dt><dd>−100 000 ₽</dd></div></dl></article>
      <article><h4>Сценарии до решения</h4><p>Меняете предпосылки и сравниваете результат.</p><dl><div><dt>Базовый результат</dt><dd>180 000 ₽</dd></div><div><dt>Продажи +10%</dt><dd>240 000 ₽</dd></div><div><dt>Затраты +10%</dt><dd>138 000 ₽</dd></div></dl></article>
    </div>
  </div>;
}

export function VisibleProcess() {
  return <div className="visible-process"><h3>От задачи к результату</h3><ol>
    <li><strong>Разбираем задачу</strong><span>Уточняем цель, данные и ожидаемый результат.</span></li>
    <li><strong>Собираю прототип</strong><span>Показываю структуру и проверяю её на ваших данных.</span></li>
    <li><strong>Проверяем и запускаем</strong><span>Сверяем показатели. Передаю инструмент и инструкцию.</span></li>
  </ol></div>;
}
