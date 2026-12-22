import { ArrowDown, ArrowUpRight, CircleCheck, Flame, MessageCircle, ShoppingBag } from "lucide-react";
import { funnel, type FunnelSegment } from "@/lib/dashboard/data";

const stageIcons = { dialogue: MessageCircle, order: ShoppingBag, paid: CircleCheck };

export function Funnel({ segment, onSegmentChange }: { segment: FunnelSegment; onSegmentChange: (segment: FunnelSegment) => void }) {
  const paidStage = funnel.stages[2];
  const conversionDifference = paidStage.hot - paidStage.warm;

  return (
    <section className="section" id="funnel" aria-labelledby="funnel-heading">
      <div className="section-heading funnel-heading"><div><h2 id="funnel-heading">Горячие заявки конвертируются лучше</h2><p>Воронка на {funnel.base} исходных контактов каждого типа</p></div>
        <div className="segmented funnel-switch" role="group" aria-label="Сегмент воронки">
          {funnel.segments.map((item) => <button key={item.id} type="button" aria-pressed={segment === item.id} onClick={() => onSegmentChange(item.id)}>{item.id === "hot" && <Flame size={15} aria-hidden="true" />}{item.label}</button>)}
        </div>
      </div>
      <div className="panel funnel-panel">
        <div className={`funnel-main ${segment === "hot" ? "funnel-hot" : ""}`} aria-live="polite" aria-atomic="true">
          <div className="funnel-base"><span>{segment === "warm" ? "Тёплые контакты" : "Горячие заявки"}</span><strong>{funnel.base} входов</strong></div>
          <div className="funnel-base-bar" />
          {funnel.stages.map((stage, index) => {
            const Icon = stageIcons[stage.id];
            return (
              <div className={`funnel-stage stage-${index + 1}`} key={stage.id}>
                <div className="funnel-stage-label"><span><Icon size={16} aria-hidden="true" />{stage.label}</span><strong>{stage[segment]}<small>%</small></strong></div>
                <div className="funnel-track"><span style={{ width: `${stage[segment]}%` }} /></div>
              </div>
            );
          })}
        </div>
        <div className="funnel-insight">
          <div className="insight-label"><ArrowUpRight size={17} aria-hidden="true" /> Полная оплата за 14 дней</div>
          <div className="conversion-compare"><div><span>Тёплые</span><strong>{paidStage.warm}<small>%</small></strong></div><div className="comparison-divider"><ArrowDown size={18} aria-hidden="true" /></div><div><span>Горячие</span><strong className="accent-text">{paidStage.hot}<small>%</small></strong></div></div>
          <div className="conversion-delta">+{conversionDifference} п. п.</div>
          <p>Горячим заявкам нужен приоритет при распределении входящего потока.</p>
        </div>
      </div>
    </section>
  );
}
