import { ArrowRight, CheckCircle2, ClipboardList, Flag, MoveUpRight, UsersRound } from "lucide-react";
import { calculateStaffing, formatDuration } from "@/lib/dashboard/calculations";
import { funnel, operations } from "@/lib/dashboard/data";

export function Recommendation() {
  const { dailyManagers, fiveTwoStaff, reserveStaff } = calculateStaffing();
  const paid = funnel.stages[2];

  return (
    <section className="section recommendation-section" id="recommendation" aria-labelledby="recommendation-heading" tabIndex={-1}>
      <div className="section-heading"><div><h2 id="recommendation-heading">Решение и план перехода</h2><p>Поэтапно переводить продажи внутрь компании</p></div><span className="decision-label small-decision"><CheckCircle2 size={16} aria-hidden="true" />Рекомендуем</span></div>
      <div className="panel recommendation-panel">
        <div className="recommendation-intro">
          <span className="recommendation-symbol"><Flag size={24} aria-hidden="true" /></span>
          <div><h3>Собственная команда с резервом</h3><p>Начать с {fiveTwoStaff} менеджеров в штате при 5/2, обеспечить {dailyManagers} человек в обычной смене и довести штат до {reserveStaff} для резерва. При запуске курсов предусмотреть дополнительное гибкое усиление.</p></div>
        </div>
        <div className="transition-steps">
          <article><span className="step-icon"><UsersRound size={23} strokeWidth={1.7} aria-hidden="true" /></span><span className="step-index">Шаг 1</span><h4>Пилот вечерней смены</h4><p>Обучить команду и перевести часть потока в окно {operations.eveningStart}–{operations.eveningEnd}. Приоритет — горячие заявки.</p></article>
          <span className="step-arrow"><ArrowRight size={19} aria-hidden="true" /></span>
          <article><span className="step-icon"><ClipboardList size={23} strokeWidth={1.7} aria-hidden="true" /></span><span className="step-index">Шаг 2</span><h4>Проверить эффект</h4><p>Сравнить медиану с {formatDuration(operations.medianFirstTouchMinutes)}, скорость ответа и долю полных оплат ({paid.warm}% тёплых / {paid.hot}% горячих).</p></article>
          <span className="step-arrow"><ArrowRight size={19} aria-hidden="true" /></span>
          <article><span className="step-icon"><MoveUpRight size={23} strokeWidth={1.7} aria-hidden="true" /></span><span className="step-index">Шаг 3</span><h4>Масштабировать</h4><p>При подтверждении результата перевести весь поток; настроить полноценное расписание и усиление на дни запусков.</p></article>
        </div>
        <div className="recommendation-note">Рекомендация основана на скорости обработки и операционной нагрузке. Данные для сравнения затрат и финансовой окупаемости в ТЗ отсутствуют.</div>
      </div>
    </section>
  );
}
