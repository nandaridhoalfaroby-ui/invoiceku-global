"use client";
import { ui, UiLang } from "../lib/i18n";
import { useState } from "react";

/* eslint-disable @typescript-eslint/no-explicit-any */

export const PAGE_COLORS: Record<string, string> = {
  dashboard: "#FFC837",
  buat: "#a78bfa",
  invoice: "#38bdf8",
  klien: "#f472b6",
  laporan: "#34d399",
};

export default function Sidebar({ page, setPage, lang, setLang }: any) {
  const t = ui[(lang as UiLang) || "en"] || ui.en;
  const [hover, setHover] = useState<string | null>(null);
  const activeColor = PAGE_COLORS[page] || "#FFC837";

  const menus: [string, string, string, string][] = [
    ["dashboard", t.dashboard, "🏠", lang === "id" ? "Ringkasan bisnis" : "Business overview"],
    ["buat", t.create, "➕", lang === "id" ? "Invoice baru" : "New invoice"],
    ["invoice", t.invoices, "🧾", lang === "id" ? "Semua tagihan" : "All invoices"],
    ["klien", t.clients, "👥", lang === "id" ? "Data pelanggan" : "Customer data"],
    ["laporan", t.reports, "📊", lang === "id" ? "Analisis & ekspor" : "Analytics & export"],
  ];

  return (
    <aside style={{
      background: `radial-gradient(600px 400px at 20% 0%, ${activeColor}22, transparent 60%), linear-gradient(180deg,#12121a 0%,#08080d 100%)`,
      borderRight: "1px solid #262633", padding: 24, minHeight: "100vh",
      position: "sticky", top: 0, display: "flex", flexDirection: "column",
      transition: "background .5s ease", overflow: "hidden",
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <div style={{
          width: 50, height: 50, borderRadius: 16, display: "grid", placeItems: "center",
          fontSize: 24, background: "linear-gradient(135deg,#FFC837,#f97316 55%,#ec4899)",
          boxShadow: "0 12px 32px rgba(249,115,22,.45), inset 0 1px 0 rgba(255,255,255,.4)",
          transform: "rotate(-4deg)",
        }}>🧾</div>
        <div>
          <h1 style={{ margin: 0, fontSize: 27, fontWeight: 950, letterSpacing: -0.8, lineHeight: 1, color: "#fff" }}>
            Invoice<span style={{ background: "linear-gradient(90deg,#FFC837,#f97316)", WebkitBackgroundClip: "text", color: "transparent" }}>Ku</span>
          </h1>
          <span style={{ fontSize: 10, fontWeight: 900, letterSpacing: 2.5, color: activeColor }}>GLOBAL • PRO</span>
        </div>
      </div>

      <p style={{ margin: "16px 0 20px", fontSize: 13.5, fontWeight: 600, lineHeight: 1.55, color: "#b6b6c2" }}>
        {t.tagline}
      </p>

      <div style={{ display: "flex", gap: 4, marginBottom: 24, background: "#17171f", border: "1px solid #2a2a38", borderRadius: 14, padding: 4, width: "fit-content", boxShadow: "inset 0 2px 8px rgba(0,0,0,.5)" }}>
        {(["id", "en"] as const).map((l) => (
          <button key={l} onClick={() => setLang(l)}
            style={{
              padding: "8px 22px", borderRadius: 10, fontSize: 13, fontWeight: 950, cursor: "pointer", border: "none",
              background: lang === l ? "linear-gradient(135deg,#FFC837,#f97316)" : "transparent",
              color: lang === l ? "#18181b" : "#8b8b96",
              boxShadow: lang === l ? "0 6px 16px rgba(249,115,22,.4)" : "none",
              transition: "all .25s ease",
            }}>
            {l === "id" ? "🇮🇩 ID" : "🌐 EN"}
          </button>
        ))}
      </div>

      <p style={{ margin: "0 0 10px 4px", fontSize: 10, fontWeight: 900, letterSpacing: 2.5, color: "#6b6b7a" }}>
        {lang === "id" ? "MENU UTAMA" : "MAIN MENU"}
      </p>

      <nav style={{ display: "grid", gap: 8 }}>
        {menus.map(([key, label, icon, desc]) => {
          const active = page === key;
          const isHover = hover === key;
          const color = PAGE_COLORS[key];
          return (
            <button key={key} onClick={() => setPage(key)}
              onMouseEnter={() => setHover(key)} onMouseLeave={() => setHover(null)}
              style={{
                width: "100%", textAlign: "left", padding: "12px 14px", borderRadius: 18,
                cursor: "pointer", display: "flex", alignItems: "center", gap: 13,
                background: active ? `linear-gradient(90deg, ${color}38, ${color}12 70%, transparent)` : isHover ? "#1a1a24" : "transparent",
                color: active || isHover ? "#fff" : "#9a9aa8",
                border: `1px solid ${active ? color + "88" : isHover ? "#333344" : "transparent"}`,
                boxShadow: active ? `0 10px 28px ${color}33, inset 4px 0 0 ${color}` : "none",
                transform: isHover && !active ? "translateX(4px)" : "translateX(0)",
                transition: "all .22s ease",
              }}>
              <span style={{
                width: 40, height: 40, borderRadius: 13, display: "grid", placeItems: "center", fontSize: 18, flexShrink: 0,
                background: active ? `linear-gradient(135deg, ${color}, ${color}99)` : "#1e1e2a",
                border: `1px solid ${active ? color : "#2e2e3e"}`,
                boxShadow: active ? `0 8px 20px ${color}55` : "none",
              }}>{icon}</span>
              <span style={{ flex: 1, minWidth: 0 }}>
                <span style={{ display: "block", fontSize: 15, fontWeight: 900, lineHeight: 1.2 }}>{label}</span>
                <span style={{ display: "block", fontSize: 11.5, fontWeight: 600, color: active ? color : "#71717f", marginTop: 2 }}>{desc}</span>
              </span>
              {active && <span style={{ width: 8, height: 8, borderRadius: 99, background: color, boxShadow: `0 0 12px ${color}` }} />}
            </button>
          );
        })}
      </nav>

      <div style={{
        marginTop: "auto", borderRadius: 20, padding: 18, position: "relative", overflow: "hidden",
        background: "linear-gradient(135deg,#FFC837,#f97316 55%,#db2777)",
        boxShadow: "0 16px 36px rgba(249,115,22,.35)",
      }}>
        <div style={{ position: "absolute", right: -20, top: -30, fontSize: 90, opacity: .18 }}>🌍</div>
        <p style={{ margin: 0, fontSize: 14, fontWeight: 950, color: "#1a1005", position: "relative" }}>InvoiceKu Global</p>
        <p style={{ margin: "5px 0 0", fontSize: 12, fontWeight: 800, lineHeight: 1.6, color: "#431407", position: "relative" }}>
          IDR • USD • JPY • SGD<br />MYR • GBP • AUD
        </p>
      </div>

      <a
        href="https://shippibility.com/invoiceku-global?ref=badge&utm_source=badge&utm_medium=embed"
        target="_blank"
        rel="noopener"
        style={{ display: "block", marginTop: 14 }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="https://shippibility.com/badge-directory/invoiceku-global.svg?theme=dark"
          alt="InvoiceKu Global on shippibility"
          width={220}
          height={54}
          style={{ width: "100%", height: "auto", display: "block" }}
        />
      </a>
    </aside>
  );
}