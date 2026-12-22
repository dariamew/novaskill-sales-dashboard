import { Bot, Clock3, CalendarDays, MoonStar } from "lucide-react";
import { formatDuration } from "@/lib/dashboard/calculations";
import { operations } from "@/lib/dashboard/data";

export function ResponseOperations() {
  return (
    <section className="section" id="operations" aria-labelledby="operations-heading">
      <div className="section-heading"><div><h2 id="operations-heading">Скорость обработки — узкое место</h2><p>Показатели за весь период наблюдения</p></div></div>
      <div className="operations-grid">
        <div className="panel evening-panel">
          <div className="panel-heading"><span className="icon-box purple-icon"><MoonStar size={18} aria-hidden="true" /></span><div><h3>Вечерний поток</h3><span>Концентрация входящих контактов</span></div></div>
          <div className="evening-content">
            <div className="donut" style={{ "--donut-value": `${operations.eveningShare}%` } as React.CSSProperties} aria-label={`${operations.eveningShare}% контактов поступают в вечернее окно`}>
              <div><strong>{operations.eveningShare}<small>%</small></strong><span>контактов</span></div>
            </div>
            <div className="evening-detail">
              <div className="evening-hours">{operations.eveningStart}<span>—</span>{operations.eveningEnd}</div>
              <div className="evening-caption"><i className="legend-dot purple-dot" />Вечернее окно</div>
              <div className="evening-caption"><i className="legend-dot dark-dot" />Остальные {100 - operations.eveningShare}%</div>
            </div>
          </div>
          <div className="evening-footer"><CalendarDays size={17} aria-hidden="true" /><strong>{operations.workingDays} дней в неделю</strong><span>работает отдел продаж</span></div>
        </div>

        <div className="panel response-panel">
          <div className="panel-heading"><span className="icon-box amber-icon"><Clock3 size={18} aria-hidden="true" /></span><div><h3>Время первого касания</h3><span>Медиана</span></div></div>
          <div className="response-median"><strong>{formatDuration(operations.medianFirstTouchMinutes)}</strong><span className="warning-pill">Длительное ожидание</span></div>
          <div className="response-bars">
            <div className="response-bar-row"><span>За 15 минут</span><div className="progress-track"><span style={{ width: `${operations.response15Minutes}%` }} /></div><strong>{operations.response15Minutes}%</strong></div>
            <div className="response-bar-row"><span>За 3 рабочих часа</span><div className="progress-track"><span style={{ width: `${operations.response3WorkHours}%` }} /></div><strong>{operations.response3WorkHours}%</strong></div>
          </div>
          <div className="automation-note"><Bot size={19} aria-hidden="true" /><p><strong>{operations.automationFirst}% входящих сообщений</strong><span>сначала получает ответ только от автоматики</span></p></div>
        </div>
      </div>
    </section>
  );
}
