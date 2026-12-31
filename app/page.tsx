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

const NAV = {
  id: [["dashboard", "🏠", "Beranda"], ["buat", "➕", "Buat"], ["invoice", "🧾", "Invoice"], ["klien", "👥", "Klien"], ["laporan", "📊", "Laporan"]] as const,
  en: [["dashboard", "🏠", "Home"], ["buat", "➕", "Create"], ["invoice", "🧾", "Invoices"], ["klien", "👥", "Clients"], ["laporan", "📊", "Reports"]] as const,
};
const NAV_COLORS: Record<string, string> = { dashboard: "#FFC837", buat: "#a78bfa", invoice: "#38bdf8", klien: "#f472b6", laporan: "#34d399" };

export default function Home() {
  const [lang, setLang] = useState<Lang>("id");
  const [page, setPage] = useState("dashboard");
  const [invoices, setInvoices] = useState<Invoice[]>(initialInvoices);
  const [selectedClient, setSelectedClient] = useState("");
  const [hydrated, setHydrated] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  const t = text[lang];

  // Muat sekali: data, bahasa, halaman terakhir
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) setInvoices(parsed);
      }
    } catch {
      localStorage.removeItem(STORAGE_KEY);
    }
    const savedLang = localStorage.getItem(LANG_KEY);
    if (savedLang === "id" || savedLang === "en") setLang(savedLang);
    else if (!navigator.language.toLowerCase().startsWith("id")) setLang("en");
    const savedPage = localStorage.getItem(PAGE_KEY);
    if (savedPage && NAV_COLORS[savedPage]) setPage(savedPage);
    setHydrated(true);
  }, []);

  // Simpan HANYA setelah muat selesai — anti ketimpa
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
  }, [lang, page, hydrated]);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 860);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  const goCreateFor = (name: string) => {
    setSelectedClient(name);
    setPage("buat");
  };

  if (!hydrated) {
    return (
      <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", background: "#08080d", color: "#fff", fontFamily: "system-ui, sans-serif" }}>
        <div style={{ textAlign: "center" }}>
          <p style={{ margin: 0, fontSize: 54 }}>🧾</p>
          <p style={{ margin: "12px 0 0", fontSize: 22, fontWeight: 950 }}>
            Invoice<span style={{ color: "#FFC837" }}>Ku</span>
          </p>
        </div>
      </main>
    );
  }

  return (
    <main style={{
      display: "grid",
      gridTemplateColumns: isMobile ? "1fr" : "282px minmax(0,1fr)",
      minHeight: "100vh",
      background: "radial-gradient(900px 520px at 85% -10%, rgba(255,200,55,.10), transparent 60%), radial-gradient(800px 520px at -10% 110%, rgba(167,139,250,.10), transparent 60%), #08080d",
      color: "#fff",
      fontFamily: "system-ui, -apple-system, 'Segoe UI', sans-serif",
    }}>
      {!isMobile && <Sidebar page={page} setPage={setPage} lang={lang} setLang={setLang} t={t} />}

      <section style={{
        padding: isMobile ? "18px 16px 104px" : "28px 32px 40px",
        display: "grid", gap: 20, alignContent: "start",
        maxWidth: 1240, width: "100%", margin: "0 auto", boxSizing: "border-box", minWidth: 0,
      }}>
        {isMobile && (
          <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span style={{ width: 42, height: 42, borderRadius: 14, display: "grid", placeItems: "center", fontSize: 20, background: "linear-gradient(135deg,#FFC837,#f97316 55%,#ec4899)", boxShadow: "0 10px 24px rgba(249,115,22,.42)" }}>🧾</span>
              <h1 style={{ margin: 0, fontSize: 23, fontWeight: 950, letterSpacing: -0.5 }}>
                Invoice<span style={{ color: "#FFC837" }}>Ku</span>
              </h1>
            </div>
            <div style={{ display: "flex", gap: 4, background: "#14141e", border: "1px solid #2a2a3c", borderRadius: 13, padding: 4 }}>
              {(["id", "en"] as const).map((l) => (
                <button key={l} onClick={() => setLang(l)}
                  style={{ padding: "7px 16px", borderRadius: 9, fontSize: 12.5, fontWeight: 950, cursor: "pointer", border: "none",
                    background: lang === l ? "linear-gradient(135deg,#FFC837,#f97316)" : "transparent",
                    color: lang === l ? "#18181b" : "#8b8b9c" }}>
                  {l === "id" ? "🇮🇩 ID" : "🌐 EN"}
                </button>
              ))}
            </div>
          </header>
        )}

        {page === "dashboard" && <Dashboard invoices={invoices} t={t} setPage={setPage} lang={lang} />}

        {page === "buat" && (
          <CreateInvoice
            key={`create-${selectedClient}`}
            t={t}
            lang={lang}
            defaultClient={selectedClient}
            onCreate={(invoice: Invoice) => {
              setInvoices((prev) => [invoice, ...prev]);
              setSelectedClient("");
              setPage("invoice");
            }}
          />
        )}

        {page === "invoice" && <InvoiceList invoices={invoices} setInvoices={setInvoices} t={t} lang={lang} />}

        {page === "klien" && <Clients invoices={invoices} t={t} lang={lang} onSelectClient={goCreateFor} />}

        {page === "laporan" && <Report invoices={invoices} t={t} lang={lang} />}
      </section>

      {isMobile && (
        <nav style={{
          position: "fixed", left: 12, right: 12, bottom: 12, zIndex: 50,
          display: "grid", gridTemplateColumns: "repeat(5,1fr)", gap: 4,
          background: "rgba(16,16,24,.92)", backdropFilter: "blur(14px)",
          border: "1px solid #2e2e42", borderRadius: 24, padding: 7,
          boxShadow: "0 22px 48px rgba(0,0,0,.6)",
        }}>
          {NAV[lang].map(([key, icon, label]) => {
            const active = page === key;
            const color = NAV_COLORS[key];
            return (
              <button key={key} onClick={() => setPage(key)}
                style={{ padding: "9px 2px 7px", borderRadius: 17, border: `1px solid ${active ? color + "77" : "transparent"}`, cursor: "pointer",
                  background: active ? `linear-gradient(160deg, ${color}38, ${color}12)` : "transparent",
                  color: active ? "#fff" : "#8b8b9c", display: "grid", gap: 2, placeItems: "center" }}>
                <span style={{ fontSize: 19, lineHeight: 1 }}>{icon}</span>
                <span style={{ fontSize: 10.5, fontWeight: 900, color: active ? color : "#8b8b9c" }}>{label}</span>
              </button>
            );
          })}
        </nav>
      )}
    </main>
  );
}