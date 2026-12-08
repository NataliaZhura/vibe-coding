type Props = { onChoose: (service: string) => void };

export function AudienceOffers({ onChoose }: Props) {
  return <div className="audience-offers">
    <article><h3>Собственнику бизнеса</h3><p>Понять, куда уходят деньги, что приносит прибыль и хватит ли средств на будущие платежи.</p><p className="offer-tools">ДДС · ОПиУ · платёжный календарь</p><button className="text-button" onClick={() => onChoose('AI для управленческой отчетности и бюджетов')}>Обсудить задачу <svg className="arrow" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" /></svg></button></article>
    <article><h3>Финансовой команде</h3><p>Сократить ручную сборку отчётов, связать бюджет с фактом и сравнивать сценарии в одной модели.</p><p className="offer-tools">Бюджетирование · план-факт · дашборды</p><button className="text-button" onClick={() => onChoose('Финмодели и интерактивные дашборды')}>Обсудить задачу <svg className="arrow" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" /></svg></button></article>
  </div>;
}

export function VisibleExamples() {
  return <div className="visible-examples">
    <h3>С какими задачами помогу</h3>
    <p className="examples-note">Процессы, команда и финансы - три направления работы с вашим бизнесом.</p>
    <div className="example-grid">
      <article><h4>Навести порядок в процессах</h4><dl>
        <div><dt>Задача</dt><dd>Много ручной работы, задачи дублируются, время уходит на рутину.</dd></div>
        <div><dt>Что делаем</dt><dd>Разбираем процессы. Определяем, что автоматизировать, что передать AI, а что сотрудникам.</dd></div>
        <div><dt>Что вы получите</dt><dd>План изменений с приоритетами, распределением задач и точками контроля.</dd></div>
      </dl></article>
      <article><h4>Выстроить управление командой</h4><dl>
        <div><dt>Задача</dt><dd>Руководитель вовлечён в каждую мелочь, ответственность и ожидания не всегда понятны.</dd></div>
        <div><dt>Что делаем</dt><dd>Распределяем задачи и ответственность. Определяем, что делегировать, как контролировать выполнение и оценивать результат.</dd></div>
        <div><dt>Что вы получите</dt><dd>Понятные роли, правила делегирования и показатели для управления командой.</dd></div>
      </dl></article>
      <article><h4>Сделать финансы понятными</h4><dl>
        <div><dt>Задача</dt><dd>Данные в разных таблицах, отчёты собираются вручную, причины отклонений неясны.</dd></div>
        <div><dt>Что делаем</dt><dd>Связываем исходные данные, ДДС, ОПиУ и бюджет. Настраиваем план-факт и сравнение сценариев.</dd></div>
        <div><dt>Что вы получите</dt><dd>Связанные отчёты и модель, в которой можно проверить цифры и оценить последствия решений.</dd></div>
      </dl></article>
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
