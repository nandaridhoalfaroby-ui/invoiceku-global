"use client";

import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import Dashboard from "../components/Dashboard";
import CreateInvoice from "../components/CreateInvoice";
import InvoiceList from "../components/InvoiceList";
import Clients from "../components/Clients";
import Report from "../components/Report";
import { initialInvoices, text } from "../lib/data";
import { Invoice, Lang } from "../lib/types";

const STORAGE_KEY = "invoiceku-global-v4";
const LANG_KEY = "invoiceku-lang";
const PAGE_KEY = "invoiceku-page";
const ACCENT = "#FFC837";

const NAV = {
  id: [["dashboard", "🏠", "Beranda"], ["buat", "➕", "Buat"], ["invoice", "🧾", "Invoice"], ["klien", "👥", "Klien"], ["laporan", "📊", "Laporan"]] as const,
  en: [["dashboard", "🏠", "Home"], ["buat", "➕", "Create"], ["invoice", "🧾", "Invoices"], ["klien", "👥", "Clients"], ["laporan", "📊", "Reports"]] as const,
};
const PAGES = NAV.id.map(([k]) => k) as string[];

// Emil Kowalski easing
const SPRING = "cubic-bezier(0.32, 0.72, 0, 1)";
const OUT = "cubic-bezier(0.23, 1, 0.32, 1)";

// Data localStorage jangan dipercaya mentah-mentah
function isInvoice(v: unknown): v is Invoice {
  if (!v || typeof v !== "object") return false;
  const o = v as Record<string, unknown>;
  return (
    typeof o.id === "string" &&
    typeof o.client === "string" &&
    typeof o.currency === "string" &&
    Array.isArray(o.items)
  );
}

export default function Home() {
  const [lang, setLang] = useState<Lang>("id");
  const [page, setPage] = useState("dashboard");
  const [invoices, setInvoices] = useState<Invoice[]>(initialInvoices);
  const [selectedClient, setSelectedClient] = useState("");
  const [hydrated, setHydrated] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  const t = text[lang];
  const activeIndex = NAV[lang].findIndex(([k]) => k === page);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed: unknown = JSON.parse(saved);
        if (Array.isArray(parsed)) setInvoices(parsed.filter(isInvoice));
      }
    } catch { localStorage.removeItem(STORAGE_KEY); }
    const savedLang = localStorage.getItem(LANG_KEY);
    if (savedLang === "id" || savedLang === "en") setLang(savedLang);
    else if (!navigator.language.toLowerCase().startsWith("id")) setLang("en");
    const savedPage = localStorage.getItem(PAGE_KEY);
    if (savedPage && PAGES.includes(savedPage)) setPage(savedPage);
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(invoices)); } catch {}
  }, [invoices, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(LANG_KEY, lang);
      localStorage.setItem(PAGE_KEY, page);
    } catch {}
    document.documentElement.lang = lang;
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, [lang, page, hydrated]);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 860);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  const goCreateFor = (name: string) => { setSelectedClient(name); setPage("buat"); };

  if (!hydrated) {
    return (
      <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", background: "#08080d", color: "#fff" }}>
        <style>{`@keyframes pop{0%{opacity:0;transform:scale(.92) translateY(8px)}100%{opacity:1;transform:scale(1) translateY(0)}} @keyframes floaty{0%,100%{transform:translateY(0) rotate(-3deg)}50%{transform:translateY(-6px) rotate(3deg)}}`}</style>
        <div style={{ textAlign: "center", animation: `pop .5s ${OUT} both` }}>
          <p style={{ margin: 0, fontSize: 54, animation: "floaty 1.6s ease-in-out infinite" }}>🧾</p>
          <p style={{ margin: "12px 0 0", fontSize: 22, fontWeight: 800, letterSpacing: -0.5 }}>Invoice<span style={{ color: ACCENT }}>Ku</span></p>
        </div>
      </main>
    );
  }

  return (
    <main style={{
      display: "grid",
      gridTemplateColumns: isMobile ? "1fr" : "282px minmax(0,1fr)",
      minHeight: "100vh",
      background: "radial-gradient(900px 520px at 85% -10%, rgba(255,200,55,.10), transparent 60%), #08080d",
      color: "#fff",
      WebkitTapHighlightColor: "transparent",
    }}>
      <style>{`
        @keyframes pageIn{0%{opacity:0;transform:translateY(14px)}100%{opacity:1;transform:translateY(0)}}
        @keyframes riseIn{0%{opacity:0;transform:translateY(10px)}100%{opacity:1;transform:translateY(0)}}
        @keyframes navIn{0%{opacity:0;transform:translateY(24px) scale(.97)}100%{opacity:1;transform:translateY(0) scale(1)}}
        .ik-page{animation:pageIn .42s ${OUT} both}
        .ik-press{transition:transform .16s ${SPRING}, color .2s ease}
        .ik-press:active{transform:scale(.94)}
        @media (hover:hover){ .ik-logo:hover{transform:rotate(-6deg) scale(1.06)} }
        .ik-logo{transition:transform .35s ${SPRING}}
        @media (prefers-reduced-motion:reduce){*{animation-duration:.01ms!important;transition-duration:.01ms!important}}
      `}</style>

      {!isMobile && <Sidebar page={page} setPage={setPage} lang={lang} setLang={setLang} t={t} />}

      <section style={{
        padding: isMobile ? "18px 16px 110px" : "28px 32px 40px",
        display: "grid", gap: 20, alignContent: "start",
        maxWidth: 1240, width: "100%", margin: "0 auto", boxSizing: "border-box", minWidth: 0,
      }}>
        {isMobile && (
          <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, animation: `riseIn .45s ${OUT} both` }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span className="ik-logo" style={{ width: 42, height: 42, borderRadius: 14, display: "grid", placeItems: "center", fontSize: 20, background: "linear-gradient(135deg,#FFC837,#f97316)", boxShadow: "0 10px 24px rgba(249,115,22,.42), inset 0 1px 0 rgba(255,255,255,.35)" }}>🧾</span>
              <h1 style={{ margin: 0, fontSize: 23, fontWeight: 800, letterSpacing: -0.6 }}>Invoice<span style={{ color: ACCENT }}>Ku</span></h1>
            </div>
            <div style={{ position: "relative", display: "flex", background: "#14141e", border: "1px solid #2a2a3c", borderRadius: 13, padding: 4 }}>
              <span aria-hidden style={{
                position: "absolute", top: 4, bottom: 4, left: 4, width: "calc(50% - 4px)", borderRadius: 9,
                background: "linear-gradient(135deg,#FFC837,#f97316)", boxShadow: "0 6px 16px rgba(249,115,22,.35)",
                transform: lang === "en" ? "translateX(100%)" : "translateX(0)",
                transition: `transform .38s ${SPRING}`,
              }} />
              {(["id", "en"] as const).map((l) => (
                <button key={l} onClick={() => setLang(l)} className="ik-press"
                  style={{ position: "relative", zIndex: 1, padding: "7px 16px", borderRadius: 9, fontSize: 12.5, fontWeight: 800, cursor: "pointer", border: "none", background: "transparent", color: lang === l ? "#18181b" : "#8b8b9c" }}>
                  {l === "id" ? "🇮🇩 ID" : "🌐 EN"}
                </button>
              ))}
            </div>
          </header>
        )}

        <div key={page + lang} className="ik-page" style={{ display: "grid", gap: 20, minWidth: 0 }}>
          {page === "dashboard" && <Dashboard invoices={invoices} t={t} setPage={setPage} lang={lang} />}
          {page === "buat" && (
            <CreateInvoice key={`create-${selectedClient}`} t={t} lang={lang} defaultClient={selectedClient}
              onCreate={(invoice: Invoice) => { setInvoices((prev) => [invoice, ...prev]); setSelectedClient(""); setPage("invoice"); }} />
          )}
          {page === "invoice" && <InvoiceList invoices={invoices} setInvoices={setInvoices} t={t} lang={lang} />}
          {page === "klien" && <Clients invoices={invoices} t={t} lang={lang} onSelectClient={goCreateFor} />}
          {page === "laporan" && <Report invoices={invoices} t={t} lang={lang} />}
        </div>
      </section>

      {isMobile && (
        <nav style={{
          position: "fixed", left: 12, right: 12, bottom: 12, zIndex: 50,
          background: "rgba(16,16,24,.88)", backdropFilter: "blur(18px) saturate(1.4)", WebkitBackdropFilter: "blur(18px) saturate(1.4)",
          border: "1px solid rgba(255,255,255,.09)", borderRadius: 24, padding: 7,
          boxShadow: "0 22px 48px rgba(0,0,0,.6), inset 0 1px 0 rgba(255,255,255,.07)",
          animation: `navIn .5s ${SPRING} both`,
        }}>
          <div style={{ position: "relative", display: "grid", gridTemplateColumns: "repeat(5,1fr)", gap: 4 }}>
            <span aria-hidden style={{
              position: "absolute", top: 0, bottom: 0, left: 0, width: "calc((100% - 16px) / 5)", borderRadius: 17,
              background: "linear-gradient(160deg, rgba(255,200,55,.22), rgba(255,200,55,.07))",
              border: "1px solid rgba(255,200,55,.47)",
              boxShadow: "0 8px 20px rgba(255,200,55,.13), inset 0 1px 0 rgba(255,255,255,.12)",
              transform: `translateX(calc(${activeIndex} * (100% + 4px)))`,
              transition: `transform .45s ${SPRING}`,
            }} />
            {NAV[lang].map(([key, icon, label]) => {
              const active = page === key;
              return (
                <button key={key} onClick={() => setPage(key)} className="ik-press"
                  style={{ position: "relative", zIndex: 1, padding: "9px 2px 7px", borderRadius: 17, border: "1px solid transparent", cursor: "pointer",
                    background: "transparent", color: active ? "#fff" : "#8b8b9c", display: "grid", gap: 2, placeItems: "center" }}>
                  <span style={{ fontSize: 19, lineHeight: 1, transform: active ? "translateY(-1px) scale(1.12)" : "scale(1)", transition: `transform .38s ${SPRING}`, filter: active ? "drop-shadow(0 4px 10px rgba(255,200,55,.4))" : "none" }}>{icon}</span>
                  <span style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: .2, color: active ? ACCENT : "#8b8b9c", transition: "color .25s ease" }}>{label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </main>
  );
}