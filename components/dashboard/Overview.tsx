import { ArrowDownRight, ArrowUpRight, Clock3, Flame, MoveUpRight, UsersRound } from "lucide-react";
import { formatDuration, formatNumber, formatSigned, monthlyMetrics, calculateStaffing } from "@/lib/dashboard/calculations";
import { monthlyData, operations, type Month } from "@/lib/dashboard/data";

type OverviewProps = { selectedMonth: Month; onMonthChange: (month: Month) => void };

export function Overview({ selectedMonth, onMonthChange }: OverviewProps) {
  const metrics = monthlyMetrics(selectedMonth);
  const { dailyManagers, fiveTwoStaff, reserveStaff, additionalStaff } = calculateStaffing();

  return (
    <section className="section overview-section" id="overview" aria-labelledby="overview-heading">
      <div className="overview-heading">
        <div>
          <div className="eyebrow"><span className="eyebrow-line" />Управленческий отчёт</div>
          <h1 id="overview-heading">Свой отдел продаж</h1>
          <p className="page-description">Оценка перехода от аутсорсинга к собственной команде</p>
        </div>
        <span className="report-context">EdTech · NovaSkill</span>
      </div>

      <div className="decision-hero">
        <div className="hero-copy">
          <div className="decision-label"><span className="status-dot" />Рекомендуем поэтапный переход</div>
          <h2>Пора создавать<br className="desktop-break" /> свою команду.</h2>
          <p>Поток тёплых контактов вырос на {formatNumber(monthlyMetrics("august").warmGrowth, 0)}% за три месяца, а медиана первого касания — {formatDuration(operations.medianFirstTouchMinutes)}. Собственная команда позволит управлять скоростью и вечерней нагрузкой.</p>
          <a className="primary-button" href="#recommendation">Показать рекомендацию <ArrowDownRight size={17} strokeWidth={2.2} aria-hidden="true" /></a>
        </div>
        <div className="hero-staff">
          <div className="hero-staff-label"><UsersRound size={17} aria-hidden="true" /> Целевой штат</div>
          <div className="hero-staff-number">{reserveStaff}<span>менеджеров</span></div>
          <div className="staff-units" aria-label={`${fiveTwoStaff} базовых сотрудников и ${additionalStaff} сотрудника в резерве`}>
            {Array.from({ length: reserveStaff }, (_, index) => <span className={index >= fiveTwoStaff ? "staff-unit reserve-unit" : "staff-unit"} key={index} />)}
          </div>
          <div className="staff-legend"><span><i className="legend-dot accent-dot" />{fiveTwoStaff} базовый штат</span><span><i className="legend-dot reserve-dot" />+{additionalStaff} резерв</span></div>
          <div className="hero-staff-foot"><span>Обычная смена</span><strong>{dailyManagers} менеджеров</strong></div>
        </div>
      </div>

      <div className="overview-metrics-title">
        <h2 className="compact-heading">Ключевые показатели</h2>
        <div className="segmented" role="group" aria-label="Выбрать месяц">
          {monthlyData.map((month) => (
            <button type="button" key={month.id} aria-pressed={selectedMonth === month.id} onClick={() => onMonthChange(month.id)}>{month.label}</button>
          ))}
        </div>
      </div>
      <div className="kpi-grid" aria-live="polite" aria-atomic="true">
        <div className="kpi-card">
          <div className="kpi-top"><span>Тёплые контакты</span><UsersRound size={18} aria-hidden="true" /></div>
          <div className="kpi-value">{metrics.warm}<span>/ день</span></div>
          <div className={`kpi-foot ${selectedMonth !== "june" ? "positive" : ""}`}>{selectedMonth !== "june" && <MoveUpRight size={13} aria-hidden="true" />}{selectedMonth === "june" ? "Базовый период" : `${formatSigned(metrics.warmGrowth)}% к июню`}</div>
        </div>
        <div className="kpi-card hot-card">
          <div className="kpi-top"><span>Горячие заявки</span><Flame size={18} aria-hidden="true" /></div>
          <div className="kpi-value">{metrics.hot}<span>/ день</span></div>
          <div className={`kpi-foot ${selectedMonth !== "june" ? "positive" : ""}`}>{selectedMonth !== "june" && <MoveUpRight size={13} aria-hidden="true" />}{selectedMonth === "june" ? "Базовый период" : `${formatSigned(metrics.hotGrowth)}% к июню`}</div>
        </div>
        <div className="kpi-card ratio-card">
          <div className="kpi-top"><span>Контактов на заявку</span><ArrowUpRight size={18} aria-hidden="true" /></div>
          <div className="kpi-value">{formatNumber(metrics.warmPerHot)}<span>к 1</span></div>
          <div className="kpi-foot">Соотношение в {selectedMonth === "august" ? "августе" : selectedMonth === "july" ? "июле" : "июне"}</div>
        </div>
        <div className="kpi-card warning-card">
          <div className="kpi-top"><span>Первое касание</span><Clock3 size={18} aria-hidden="true" /></div>
          <div className="kpi-value time-value">{Math.floor(operations.medianFirstTouchMinutes / 60)}<span>ч</span> {operations.medianFirstTouchMinutes % 60}<span>мин</span></div>
          <div className="kpi-foot warning">Медиана за весь период</div>
        </div>
      </div>
    </section>
  );
}
