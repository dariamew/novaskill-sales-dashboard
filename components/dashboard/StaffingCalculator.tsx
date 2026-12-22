import { AlertCircle, CheckCircle2, ChevronDown, Minus, Plus, ShieldCheck, UsersRound } from "lucide-react";
import { calculateShift, calculateStaffing, formatNumber, formatSigned } from "@/lib/dashboard/calculations";
import { staffingAssumptions } from "@/lib/dashboard/data";

const statusContent = {
  deficit: { label: "Дефицит", icon: AlertCircle, detail: "Требуется увеличить смену" },
  balance: { label: "Баланс", icon: CheckCircle2, detail: "Минимальная достаточная смена" },
  reserve: { label: "Резерв", icon: ShieldCheck, detail: "Есть дополнительная ёмкость" },
};

type StaffingProps = { managers: number; onManagersChange: (managers: number) => void };

export function StaffingCalculator({ managers, onManagersChange }: StaffingProps) {
  const model = calculateStaffing();
  const shift = calculateShift(managers);
  const { requiredHoursPerDay, usefulHoursPerShift, minManagers, maxManagers, reserveRate } = staffingAssumptions;
  const status = statusContent[shift.status];
  const StatusIcon = status.icon;
  const sliderProgress = ((managers - minManagers) / (maxManagers - minManagers)) * 100;
  const scaleMax = Math.max(shift.capacity, requiredHoursPerDay);

  return (
    <section className="section" id="staffing" aria-labelledby="staffing-heading">
      <div className="section-heading"><div><h2 id="staffing-heading">Сколько менеджеров нужно?</h2><p>Рассчитайте ёмкость смены и базовый штат собственной команды</p></div><span className="interactive-label"><span className="status-dot" />Сценарий</span></div>
      <div className="assumption-strip"><div><strong>{requiredHoursPerDay} ч</strong><span>работы требуется в день</span></div><span className="divider-symbol">÷</span><div><strong>{usefulHoursPerShift} ч</strong><span>полезной работы за смену</span></div><span className="divider-symbol">=</span><div><strong className="accent-text">{model.dailyManagers} чел.</strong><span>минимум в смене</span></div></div>
      <div className="panel calculator-panel">
        <div className="calculator-control">
          <h3 id="manager-label"><UsersRound size={18} aria-hidden="true" /> Менеджеров в смене</h3>
          <div className="number-stepper">
            <button type="button" aria-label="Уменьшить число менеджеров" disabled={managers === minManagers} onClick={() => onManagersChange(managers - 1)}><Minus size={19} aria-hidden="true" /></button>
            <output htmlFor="manager-slider" className="manager-number">{managers}<small>чел.</small></output>
            <button type="button" aria-label="Увеличить число менеджеров" disabled={managers === maxManagers} onClick={() => onManagersChange(managers + 1)}><Plus size={19} aria-hidden="true" /></button>
          </div>
          <input type="range" id="manager-slider" min={minManagers} max={maxManagers} step={1} value={managers} aria-labelledby="manager-label" aria-valuetext={`${managers} менеджеров, ${status.label.toLowerCase()}`} onChange={(event) => onManagersChange(Number(event.target.value))} style={{ "--range-progress": `${sliderProgress}%` } as React.CSSProperties} />
          <div className="slider-ticks"><span>{minManagers}</span><span className="balance-tick" style={{ left: `${(model.dailyManagers - minManagers) / (maxManagers - minManagers) * 100}%` }}>{model.dailyManagers} · баланс</span><span>{maxManagers}</span></div>
          <div className="scenario-buttons"><button type="button" onClick={() => onManagersChange(model.dailyManagers - 1)} aria-pressed={managers === model.dailyManagers - 1}>{model.dailyManagers - 1} · Дефицит</button><button type="button" onClick={() => onManagersChange(model.dailyManagers)} aria-pressed={managers === model.dailyManagers}>{model.dailyManagers} · Баланс</button><button type="button" onClick={() => onManagersChange(model.dailyManagers + 1)} aria-pressed={managers === model.dailyManagers + 1}>{model.dailyManagers + 1} · Резерв</button></div>
        </div>
        <div className={`calculator-result ${shift.status}`} aria-live="polite" aria-atomic="true">
          <div className="scenario-status"><span className="scenario-icon"><StatusIcon size={20} aria-hidden="true" /></span><div><strong>{status.label}</strong><span>{status.detail}</span></div><span className="margin-label">{formatSigned(shift.margin)} ч</span></div>
          <div className="load-stats"><div><span>Нагрузка на человека</span><strong>{formatNumber(shift.loadPerManager, 2)}<small> ч</small></strong></div><div><span>Ёмкость смены</span><strong>{shift.capacity}<small> ч</small></strong></div><div><span>Загрузка</span><strong>{formatNumber(shift.utilization, 0)}<small>%</small></strong></div></div>
          <div className="capacity-comparison">
            <div><span>Потребность</span><div className="capacity-track"><span style={{ width: `${requiredHoursPerDay / scaleMax * 100}%` }} /></div><strong>{requiredHoursPerDay} ч</strong></div>
            <div><span>Ёмкость</span><div className="capacity-track capacity-fill"><span style={{ width: `${shift.capacity / scaleMax * 100}%` }} /></div><strong>{shift.capacity} ч</strong></div>
          </div>
        </div>
      </div>
      <div className="staffing-plan">
        <div className="staffing-plan-card"><span>График 6 смен / нед.</span><strong>{model.sixDayStaff}<small> чел.</small></strong><p>Покрытие {model.weeklyShifts} смен в неделю</p></div>
        <div className="staffing-plan-card"><span>Базовый штат 5/2</span><strong>{model.fiveTwoStaff}<small> чел.</small></strong><p>При ежедневном покрытии</p></div>
        <div className="staffing-plan-card recommended-staff"><span>Штат с резервом +{formatNumber(reserveRate * 100)}%</span><strong>{model.reserveStaff}<small> чел.</small></strong><p>+{model.additionalStaff} сотрудника к базовому штату</p></div>
      </div>
      <details className="methodology">
        <summary>Как рассчитан штат <ChevronDown size={17} aria-hidden="true" /></summary>
        <p>{requiredHoursPerDay} ÷ {usefulHoursPerShift} = {formatNumber(model.managersEquivalent, 2)} → {model.dailyManagers} менеджеров ежедневно. Это {model.weeklyShifts} смен в неделю. При 6 сменах на сотрудника {model.sixDayEquivalent} человек покрывают {model.weeklyHours} часов в среднем, а для ежедневного целочисленного графика требуется {model.sixDayStaff}. При 5/2 нужно округлить {model.weeklyShifts} ÷ {staffingAssumptions.shiftsFiveTwo} до {model.fiveTwoStaff} человек. С резервом {reserveRate * 100}% целевой штат — {model.reserveStaff}.</p>
        <p>Потребность {requiredHoursPerDay} ч/день задана для текущего потока. Пики требуют отдельного усиления: фактическая длительность работы с одним контактом в дни запуска неизвестна.</p>
      </details>
    </section>
  );
}
