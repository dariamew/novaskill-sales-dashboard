import type { Metadata } from "next";
import "@fontsource-variable/inter";
import "./globals.css";

export const metadata: Metadata = {
  title: "NovaSkill — Решение по отделу продаж",
  description: "Интерактивный аналитический отчёт о переходе NovaSkill к собственному отделу продаж.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  );
}
