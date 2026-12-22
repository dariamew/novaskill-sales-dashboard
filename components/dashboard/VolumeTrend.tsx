import { ArrowUpRight, Flame, TrendingUp } from "lucide-react";
import { formatNumber, monthlyMetrics } from "@/lib/dashboard/calculations";
import { launchData, monthlyData, type Month } from "@/lib/dashboard/data";

type ChartProps = {
  kind: "warm" | "hot";
  selectedMonth: Month;
  onMonthChange: (month: Month) => void;
};

function MonthlyBars({ kind, selectedMonth, onMonthChange }: ChartProps) {
  const maximum = kind === "warm" ? 200 : 20;
  const title = kind === "warm" ? "Тёплые контакты" : "Горячие заявки";
  const levels = [maximum, maximum / 2, 0];

  return (
    <div className={`monthly-chart ${kind}-chart`}>
      <div className="chart-header"><h3><span className="chart-legend-dot" />{title}</h3><span>в день</span></div>
      <div className="chart-area">
        <div className="axis-labels" aria-hidden="true">{levels.map((level) => <span key={level}>{level}</span>)}</div>
        <div className="plot">
          <div className="plot-lines" aria-hidden="true"><span /><span /><span /></div>
          <div className="chart-columns">
            {monthlyData.map((month) => (
              <button
                key={month.id}
                type="button"
                aria-pressed={selectedMonth === month.id}
                aria-label={`${month.label}: ${month[kind]} ${kind === "warm" ? "тёплых контактов" : "горячих заявок"} в день`}
                className={`bar-button ${selectedMonth === month.id ? "selected" : ""}`}
                onClick={() => onMonthChange(month.id)}
              >
                <span className="bar" style={{ height: `${month[kind] / maximum * 100}%` }}><span className="bar-value">{month[kind]}</span></span>
                <span className="bar-label">{month.shortLabel}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function VolumeTrend({ selectedMonth, onMonthChange }: Omit<ChartProps, "kind">) {
  const growth = monthlyMetrics("august");

  return (
    <section className="section" id="volume" aria-labelledby="volume-heading">
      <div className="section-heading"><div><h2 id="volume-heading">Поток набирает скорость</h2><p>Среднее число новых контактов и заявок в день</p></div><div className="growth-pill"><TrendingUp size={16} aria-hidden="true" /> +{formatNumber(growth.warmGrowth, 0)}% с июня</div></div>
      <div className="panel trend-panel">
        <div className="chart-grid">
          <MonthlyBars kind="warm" selectedMonth={selectedMonth} onMonthChange={onMonthChange} />
          <MonthlyBars kind="hot" selectedMonth={selectedMonth} onMonthChange={onMonthChange} />
        </div>
        <div className="launch-strip">
          <div className="launch-label"><span className="icon-box amber-icon"><Flame size={19} aria-hidden="true" /></span><div><h3>Дни запуска</h3><span>Пик длится около {launchData.peakDays} дней</span></div></div>
          <div><strong>{launchData.averageWarm}</strong><span>контактов обычно</span></div>
          <div><strong>{launchData.peakWarm}<ArrowUpRight size={15} aria-hidden="true" /></strong><span>максимум контактов</span></div>
          <div><strong>{launchData.peakHot}</strong><span>максимум горячих заявок</span></div>
        </div>
      </div>
    </section>
  );
}
