import { Activity, Headphones, MessageSquare, Phone, Timer, UsersRound } from "lucide-react";
import { formatNumber } from "@/lib/dashboard/calculations";
import { outsourcing } from "@/lib/dashboard/data";

export function OutsourcingTeam() {
  const metrics = [
    { icon: UsersRound, label: "Менеджеров в штате", value: outsourcing.headcount, unit: "чел." },
    { icon: Headphones, label: "В среднем в смене", value: outsourcing.averageShift, unit: "чел." },
    { icon: Phone, label: "Попыток звонка", value: outsourcing.callAttempts, unit: "/ день" },
    { icon: MessageSquare, label: "Сообщений", value: outsourcing.messages, unit: "/ день" },
    { icon: Timer, label: "Телефония, включая гудки", value: outsourcing.phoneMinutes, unit: "мин" },
    { icon: Activity, label: "Зафиксированная активность", value: outsourcing.activityHours, unit: "ч / день" },
  ];

  return (
    <section className="section" id="team" aria-labelledby="team-heading">
      <div className="section-heading"><div><h2 id="team-heading">Как работает аутсорсинг сейчас</h2><p>Средние данные текущей команды; активность и контакты — на менеджера в день</p></div></div>
      <div className="panel team-panel">
        {metrics.map(({ icon: Icon, label, value, unit }) => <div className="team-metric" key={label}>
          <div className="team-label"><span className="team-icon"><Icon size={17} strokeWidth={1.8} aria-hidden="true" /></span>{label}</div>
          <div className="team-value">{formatNumber(value)}<span>{unit}</span></div>
        </div>)}
      </div>
    </section>
  );
}
