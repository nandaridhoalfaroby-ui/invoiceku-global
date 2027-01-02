"use client";
import { ui, UiLang } from "../lib/i18n";

/* eslint-disable @typescript-eslint/no-explicit-any */

// Satu warna identitas. Export dipertahankan biar import lain nggak pecah.
export const PAGE_COLORS: Record<string, string> = {
  dashboard: "#FFC837",
  buat: "#FFC837",
  invoice: "#FFC837",
  klien: "#FFC837",
  laporan: "#FFC837",
};

const ACCENT = "#FFC837";
const SPRING = "cubic-bezier(0.32,0.72,0,1)";
const ROW_H = 66;
const ROW_GAP = 8;

export default function Sidebar({ page, setPage, lang, setLang }: any) {
  const t = ui[(lang as UiLang) || "en"] || ui.en;

  const menus: [string, string, string, string][] = [
    ["dashboard", t.dashboard, "🏠", lang === "id" ? "Ringkasan bisnis" : "Business overview"],
    ["buat", t.create, "➕", lang === "id" ? "Invoice baru" : "New invoice"],
    ["invoice", t.invoices, "🧾", lang === "id" ? "Semua tagihan" : "All invoices"],
    ["klien", t.clients, "👥", lang === "id" ? "Data pelanggan" : "Customer data"],
    ["laporan", t.reports, "📊", lang === "id" ? "Analisis & ekspor" : "Analytics & export"],
  ];
  const activeIdx = Math.max(menus.findIndex(([k]) => k === page), 0);

  return (
    <aside style={{
      background: "radial-gradient(600px 400px at 20% 0%, rgba(255,200,55,.12), transparent 60%), linear-gradient(180deg,#12121a 0%,#08080d 100%)",
      borderRight: "1px solid #262633", padding: 24, height: "100vh", boxSizing: "border-box",
      position: "sticky", top: 0, display: "flex", flexDirection: "column",
      overflowY: "auto", overflowX: "hidden", scrollbarWidth: "none",
    }}>
      <style>{`
        .sb-logo{transition:transform .45s ${SPRING}}
        @media(hover:hover){.sb-brand:hover .sb-logo{transform:rotate(4deg) translateY(-3px) scale(1.05)}}
        .sb-row{transition:transform .32s ${SPRING},color .2s ease,background .25s ease}
        @media(hover:hover){.sb-row:not(.sb-active):hover{transform:translateX(4px);background:#1a1a24;color:#fff} .sb-row:hover .sb-icon{transform:rotate(-6deg) scale(1.08)}}
        .sb-icon{transition:transform .38s ${SPRING},background .3s ease,border-color .3s ease}
        .sb-indicator{transition:transform .48s ${SPRING}}
        .sb-lang-pill{transition:transform .42s ${SPRING}}
        .sb-lang-btn{transition:color .25s ease}
        aside::-webkit-scrollbar{display:none}
      `}</style>

      <button type="button" className="sb-brand ik-rise" onClick={() => setPage("dashboard")}
        style={{ display: "flex", alignItems: "center", gap: 12, cursor: "pointer", flexShrink: 0, background: "transparent", border: "none", padding: 0, textAlign: "left" }}>
        <span className="sb-logo" style={{
          width: 50, height: 50, borderRadius: 16, display: "grid", placeItems: "center",
          fontSize: 24, background: "linear-gradient(135deg,#FFC837,#f97316)",
          boxShadow: "0 12px 32px rgba(249,115,22,.4)",
          transform: "rotate(-4deg)", flexShrink: 0,
        }}>🧾</span>
        <span>
          <span style={{ display: "block", fontSize: 27, fontWeight: 800, letterSpacing: -0.8, lineHeight: 1, color: "#fff" }}>
            Invoice<span style={{ color: ACCENT }}>Ku</span>
          </span>
          <span style={{ fontSize: 10, fontWeight: 800, letterSpacing: 2.5, color: ACCENT }}>GLOBAL • PRO</span>
        </span>
      </button>

      <p className="ik-rise" style={{ animationDelay: "60ms", margin: "16px 0 20px", fontSize: 13.5, fontWeight: 600, lineHeight: 1.55, color: "#b6b6c2", flexShrink: 0 }}>
        {t.tagline}
      </p>

      <div className="ik-rise" style={{ animationDelay: "110ms", position: "relative", display: "flex", marginBottom: 24, background: "#17171f", border: "1px solid #2a2a38", borderRadius: 14, padding: 4, width: "fit-content", flexShrink: 0 }}>
        <span className="sb-lang-pill" aria-hidden style={{
          position: "absolute", top: 4, left: 4, width: 76, height: "calc(100% - 8px)", borderRadius: 10,
          background: "linear-gradient(135deg,#FFC837,#f97316)",
          boxShadow: "0 6px 16px rgba(249,115,22,.35)",
          transform: `translateX(${lang === "en" ? 76 : 0}px)`,
        }} />
        {(["id", "en"] as const).map((l) => (
          <button key={l} onClick={() => setLang(l)} className="sb-lang-btn" aria-pressed={lang === l}
            style={{
              position: "relative", zIndex: 1, width: 76, padding: "8px 0", borderRadius: 10, fontSize: 13, fontWeight: 800,
              cursor: "pointer", border: "none", background: "transparent",
              color: lang === l ? "#18181b" : "#8b8b96",
            }}>
            {l === "id" ? "🇮🇩 ID" : "🌐 EN"}
          </button>
        ))}
      </div>

      <p className="ik-rise" style={{ animationDelay: "150ms", margin: "0 0 10px 4px", fontSize: 10, fontWeight: 800, letterSpacing: 2.5, color: "#6b6b7a", flexShrink: 0 }}>
        {lang === "id" ? "MENU UTAMA" : "MAIN MENU"}
      </p>

      <nav style={{ position: "relative", display: "grid", gap: ROW_GAP, flexShrink: 0 }}>
        <span className="sb-indicator" aria-hidden style={{
          animation: "none",
          position: "absolute", left: 0, right: 0, top: 0, height: ROW_H, borderRadius: 18, pointerEvents: "none",
          transform: `translateY(${activeIdx * (ROW_H + ROW_GAP)}px)`,
          background: "linear-gradient(90deg, rgba(255,200,55,.20), rgba(255,200,55,.06) 70%, transparent)",
          border: "1px solid rgba(255,200,55,.5)",
          boxShadow: "inset 4px 0 0 #FFC837",
        }} />
        {menus.map(([key, label, icon, desc], i) => {
          const active = page === key;
          return (
            <button key={key} onClick={() => setPage(key)} aria-current={active ? "page" : undefined}
              className={`sb-row ik-rise${active ? " sb-active" : ""}`}
              style={{
                animationDelay: `${180 + i * 50}ms`,
                position: "relative", zIndex: 1, width: "100%", height: ROW_H, textAlign: "left",
                padding: "12px 14px", borderRadius: 18, cursor: "pointer",
                display: "flex", alignItems: "center", gap: 13,
                background: "transparent", border: "1px solid transparent",
                color: active ? "#fff" : "#9a9aa8",
              }}>
              <span className="sb-icon" style={{
                width: 40, height: 40, borderRadius: 13, display: "grid", placeItems: "center", fontSize: 18, flexShrink: 0,
                background: active ? "linear-gradient(135deg,#FFC837,#f97316)" : "#1e1e2a",
                border: `1px solid ${active ? ACCENT : "#2e2e3e"}`,
                boxShadow: active ? "0 8px 20px rgba(249,115,22,.4)" : "none",
              }}>{icon}</span>
              <span style={{ flex: 1, minWidth: 0 }}>
                <span style={{ display: "block", fontSize: 15, fontWeight: 800, lineHeight: 1.2, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{label}</span>
                <span style={{ display: "block", fontSize: 11.5, fontWeight: 600, color: active ? ACCENT : "#71717f", marginTop: 2, transition: "color .3s ease", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{desc}</span>
              </span>
              <span className={active ? "ik-dot" : undefined} style={{
                width: 8, height: 8, borderRadius: 99, flexShrink: 0,
                background: ACCENT,
                opacity: active ? 1 : 0,
                transform: active ? "scale(1)" : "scale(0)",
                transition: `opacity .3s ease, transform .38s ${SPRING}`,
              }} />
            </button>
          );
        })}
      </nav>

      <div className="ik-rise" style={{ animationDelay: "220ms", marginTop: "auto", paddingTop: 24, flexShrink: 0 }}>
        <div style={{
          borderRadius: 20, padding: 18, position: "relative", overflow: "hidden",
          background: "linear-gradient(135deg,#FFC837,#f97316)",
          boxShadow: "0 16px 36px rgba(249,115,22,.32)",
        }}>
          <div className="ik-floaty" style={{ position: "absolute", right: -20, top: -30, fontSize: 90, opacity: .16, pointerEvents: "none" }}>🌍</div>
          <p style={{ margin: 0, fontSize: 14, fontWeight: 800, color: "#18181b", position: "relative" }}>InvoiceKu Global</p>
          <p style={{ margin: "5px 0 0", fontSize: 12, fontWeight: 700, lineHeight: 1.6, color: "#431407", position: "relative" }}>
            IDR • USD • JPY • SGD<br />MYR • GBP • AUD
          </p>
        </div>
      </div>

      <a
        href="https://shippibility.com/invoiceku-global?ref=badge&utm_source=badge&utm_medium=embed"
        target="_blank"
        rel="noopener noreferrer"
        className="ik-rise"
        style={{ display: "block", marginTop: 14, animationDelay: "280ms", flexShrink: 0 }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="https://shippibility.com/badge-directory/invoiceku-global.svg?theme=dark"
          alt="InvoiceKu Global on shippibility"
          width={220}
          height={54}
          loading="lazy"
          referrerPolicy="no-referrer"
          style={{ width: "100%", height: "auto", display: "block" }}
        />
      </a>
    </aside>
  );
}