"use client";

import { useEffect, useState } from "react";
import {
  Activity, ArrowUpRight, ChartColumnIncreasing, ChartNoAxesCombined,
  ClipboardCheck, Gauge, LayoutDashboard, Network, UsersRound,
} from "lucide-react";
import { defaultMonth, report, type FunnelSegment, type Month } from "@/lib/dashboard/data";
import { calculateStaffing } from "@/lib/dashboard/calculations";
import { Overview } from "./Overview";
import { VolumeTrend } from "./VolumeTrend";
import { ResponseOperations } from "./ResponseOperations";
import { Funnel } from "./Funnel";
import { OutsourcingTeam } from "./OutsourcingTeam";
import { StaffingCalculator } from "./StaffingCalculator";
import { Recommendation } from "./Recommendation";

const navigation = [
  { id: "overview", label: "Обзор", icon: LayoutDashboard },
  { id: "volume", label: "Динамика", icon: ChartNoAxesCombined },
  { id: "operations", label: "Скорость обработки", icon: Activity },
  { id: "funnel", label: "Воронка", icon: Network },
  { id: "team", label: "Текущая команда", icon: UsersRound },
  { id: "staffing", label: "Расчёт штата", icon: Gauge },
  { id: "recommendation", label: "Рекомендация", icon: ClipboardCheck },
] as const;

export function Dashboard() {
  const [selectedMonth, setSelectedMonth] = useState<Month>(defaultMonth);
  const [funnelSegment, setFunnelSegment] = useState<FunnelSegment>("warm");
  const [managersPerShift, setManagersPerShift] = useState(calculateStaffing().dailyManagers);
  const [activeSection, setActiveSection] = useState<string>(navigation[0].id);

  useEffect(() => {
    const updateSection = () => {
      const current = [...navigation].reverse().find(({ id }) => {
        const section = document.getElementById(id);
        return section && section.getBoundingClientRect().top <= 160;
      });
      setActiveSection(current?.id ?? navigation[0].id);
    };

    updateSection();
    window.addEventListener("scroll", updateSection, { passive: true });
    return () => window.removeEventListener("scroll", updateSection);
  }, []);

  return (
    <div className="dashboard-shell">
      <a className="skip-link" href="#overview">Перейти к отчёту</a>
      <aside className="sidebar">
        <a className="brand" href="#overview" aria-label="NovaSkill, обзор отчёта">
          <span className="brand-mark" aria-hidden="true"><ChartColumnIncreasing size={23} strokeWidth={2.6} /></span>
          <span className="brand-name">Nova<span>Skill</span><small>SALES INTELLIGENCE</small></span>
        </a>
        <div className="sidebar-caption">Отчёт руководителя</div>
        <nav className="sidebar-nav" aria-label="Разделы отчёта">
          {navigation.map(({ id, label, icon: Icon }) => (
            <a key={id} href={`#${id}`} aria-current={activeSection === id ? "location" : undefined}>
              <Icon size={17} strokeWidth={1.8} aria-hidden="true" />
              <span>{label}</span>
              {activeSection === id && <span className="nav-marker" aria-hidden="true" />}
            </a>
          ))}
        </nav>
        <div className="sidebar-foot">
          <span className="status-dot" />
          <div><strong>Анализ завершён</strong><small>Данные за 3 месяца</small></div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <a className="mobile-brand" href="#overview" aria-label="NovaSkill, обзор">
            <span className="brand-mark" aria-hidden="true"><ChartColumnIncreasing size={21} strokeWidth={2.6} /></span>
            <span>NovaSkill</span>
          </a>
          <div className="breadcrumb"><span>Аналитика</span><span className="breadcrumb-divider">/</span><strong>Отдел продаж</strong></div>
          <div className="topbar-date"><span className="status-dot" />{report.period}</div>
        </header>

        <div className="content-stack">
          <Overview selectedMonth={selectedMonth} onMonthChange={setSelectedMonth} />
          <VolumeTrend selectedMonth={selectedMonth} onMonthChange={setSelectedMonth} />
          <ResponseOperations />
          <Funnel segment={funnelSegment} onSegmentChange={setFunnelSegment} />
          <OutsourcingTeam />
          <StaffingCalculator managers={managersPerShift} onManagersChange={setManagersPerShift} />
          <Recommendation />
        </div>

        <footer className="report-footer">
          <p>NovaSkill · {report.period}. Источники: {report.source.toLowerCase()}. Все данные вымышлены.</p>
          <a href="#overview">К началу отчёта <ArrowUpRight size={14} aria-hidden="true" /></a>
        </footer>
      </main>
    </div>
  );
}
