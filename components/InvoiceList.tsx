"use client";
import { useState } from "react";
import { totalOf, paidOf, remainingOf, statusOf, clientOf, numberOf, dueOf, currencyOf, paymentOf, taxLabelOf, money } from "../lib/invoice";
import { ui, UiLang } from "../lib/i18n";

/* eslint-disable @typescript-eslint/no-explicit-any */
const extra = {
  id: { subtitle: "Kelola, tagih, dan pantau semua invoice dalam satu tempat.", overdue: "LEWAT JATUH TEMPO", wa: (n: string, total: string, due: string) => `Halo, berikut invoice ${n} dengan total ${total}. Jatuh tempo: ${due}. Terima kasih 🙏`, subject: (n: string) => `Invoice ${n}`, found: "invoice ditemukan", emptyDesc: "Coba ubah kata pencarian atau filter statusnya.", reset: "Reset filter" },
  en: { subtitle: "Manage, bill, and track every invoice in one place.", overdue: "OVERDUE", wa: (n: string, total: string, due: string) => `Hello, here is invoice ${n} totaling ${total}. Due date: ${due}. Thank you 🙏`, subject: (n: string) => `Invoice ${n}`, found: "invoices found", emptyDesc: "Try changing your search or status filter.", reset: "Reset filters" },
} as const;

const SPRING = "cubic-bezier(0.32,0.72,0,1)";
const ACCENT = "#FFC837";
const btn: React.CSSProperties = { padding: "9px 16px", borderRadius: 999, fontSize: 13, fontWeight: 800, cursor: "pointer", background: "#17171f", color: "#e4e4e7", border: "1px solid #2e2e3c", display: "inline-flex", alignItems: "center", gap: 6 };

// "1.000.000" dan "1,5" dua-duanya harus kebaca
const parseAmount = (raw: string) => {
  const cleaned = raw.replace(/[^\d.,]/g, "").replace(/\.(?=\d{3}(\D|$))/g, "").replace(",", ".");
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : NaN;
};
// wa.me wajib kode negara: 08xx -> 628xx
const waNumber = (raw: string) => {
  const digits = (raw || "").replace(/[^0-9]/g, "");
  return digits.startsWith("0") ? "62" + digits.slice(1) : digits;
};

export default function InvoiceList({ invoices, setInvoices, lang }: any) {
  const t = ui[(lang as UiLang) || "en"] || ui.en;
  const x = extra[(lang as UiLang) || "en"] || extra.en;
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const counts = {
    all: invoices.length,
    paid: invoices.filter((i: any) => statusOf(i) === "paid").length,
    partial: invoices.filter((i: any) => statusOf(i) === "partial").length,
    unpaid: invoices.filter((i: any) => statusOf(i) === "unpaid").length,
  };
  const shown = invoices.filter((inv: any) => {
    const q = search.trim().toLowerCase();
    return (!q || clientOf(inv).toLowerCase().includes(q) || numberOf(inv).toLowerCase().includes(q)) &&
      (filter === "all" || statusOf(inv) === filter);
  });
  const update = (id: string, patch: any) =>
    setInvoices(invoices.map((inv: any) => (inv.id === id ? { ...inv, ...patch } : inv)));
  const partial = (inv: any) => {
    const remaining = remainingOf(inv);
    const input = prompt(`${t.partialPrompt} (${currencyOf(inv)}), ${t.remainingWord} ${money(currencyOf(inv), remaining)}`, String(remaining));
    if (input === null) return;
    const amount = parseAmount(input);
    if (!amount || amount <= 0) return alert(t.invalidAmount);
    update(inv.id, { paidAmount: Math.min(paidOf(inv) + amount, totalOf(inv)) });
  };
  const badgeText = (s: string) => (s === "paid" ? t.badgePaid : s === "partial" ? t.badgePartial : t.badgeUnpaid);
  const isOverdue = (inv: any) => {
    if (statusOf(inv) === "paid") return false;
    const raw = inv.dueDate || inv.due || dueOf(inv);
    const d = new Date(raw);
    return !isNaN(d.getTime()) && d.getTime() < new Date().setHours(0, 0, 0, 0);
  };

  const chips: [string, string, string, number][] = [
    ["all", t.all, ACCENT, counts.all],
    ["paid", t.paid, "#34d399", counts.paid],
    ["partial", t.partial, "#fbbf24", counts.partial],
    ["unpaid", t.unpaid, "#fb7185", counts.unpaid],
  ];

  return (
    <div style={{ display: "grid", gap: 18, position: "relative" }}>
      <style>{`
        @keyframes il-bar{from{width:0}}
        .il-bar{animation:il-bar .9s ${SPRING} both}
        .il-chip{transition:transform .32s ${SPRING},background .25s ease,border-color .25s ease,color .2s ease}
      `}</style>

      <div style={{ position: "absolute", top: -80, right: -40, width: 480, height: 340, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,200,55,.14), transparent 70%)", pointerEvents: "none" }} />

      <div className="ik-rise" style={{ position: "relative" }}>
        <span style={{ fontSize: 11, fontWeight: 800, letterSpacing: 2.5, color: ACCENT }}>INVOICEKU • BILLING</span>
        <h2 style={{ margin: "6px 0 0", fontSize: 40, fontWeight: 800, letterSpacing: -1.2, color: "#fff", lineHeight: 1 }}>🧾 {t.invoices}</h2>
        <p style={{ margin: "10px 0 0", fontSize: 14, fontWeight: 650, color: "#b6b6c4" }}>{x.subtitle}</p>
      </div>

      <div className="ik-rise" style={{ animationDelay: "60ms", position: "relative", display: "grid", gap: 14, borderRadius: 24, padding: 18, background: "linear-gradient(150deg, rgba(255,200,55,.08), #101018 55%)", border: "1px solid rgba(255,200,55,.3)", boxShadow: "0 20px 40px rgba(0,0,0,.4)" }}>
        <div style={{ position: "relative" }}>
          <span style={{ position: "absolute", left: 16, top: "50%", transform: "translateY(-50%)", fontSize: 17, pointerEvents: "none" }}>🔍</span>
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t.searchPlaceholder} maxLength={80}
            style={{ width: "100%", boxSizing: "border-box", background: "#0b0b11", color: "#fff", border: "1px solid #2e2e3e", borderRadius: 16, padding: "14px 46px", fontWeight: 650, fontSize: 14.5, outline: "none" }} />
          {search && (
            <button onClick={() => setSearch("")} className="ik-pop" aria-label="Clear"
              style={{ position: "absolute", right: 10, top: "50%", marginTop: -15, width: 30, height: 30, borderRadius: 99, border: "none", cursor: "pointer", background: "#23232f", color: "#fff", fontWeight: 800 }}>✕</button>
          )}
        </div>
        <div style={{ display: "flex", gap: 9, flexWrap: "wrap", alignItems: "center" }}>
          {chips.map(([key, label, color, count]) => {
            const active = filter === key;
            return (
              <button key={key} onClick={() => setFilter(key)} className="il-chip"
                style={{ padding: "9px 16px", borderRadius: 999, fontSize: 13, fontWeight: 800, cursor: "pointer", display: "flex", gap: 8, alignItems: "center",
                  transform: active ? "translateY(-2px)" : "translateY(0)",
                  background: active ? color : "#17171f",
                  color: active ? "#0b0b11" : "#b6b6c4",
                  border: `1px solid ${active ? color : "#2e2e3c"}` }}>
                {label}
                <span key={count} className="ik-pop" style={{ background: active ? "rgba(0,0,0,.22)" : color + "1f", color: active ? "#fff" : color, borderRadius: 999, padding: "1px 8px", fontSize: 11.5 }}>{count}</span>
              </button>
            );
          })}
          <span key={shown.length} className="ik-pop" style={{ marginLeft: "auto", fontSize: 12.5, fontWeight: 800, color: "#8b8b9c" }}>{shown.length} {x.found}</span>
        </div>
      </div>

      <div key={filter + search} className="ik-stagger" style={{ display: "grid", gap: 18, position: "relative" }}>
        {shown.map((inv: any, idx: number) => {
          const total = totalOf(inv), paid = paidOf(inv), status = statusOf(inv), currency = currencyOf(inv);
          const overdue = isOverdue(inv);
          const color = overdue ? "#ef4444" : status === "paid" ? "#34d399" : status === "partial" ? "#fbbf24" : "#fb7185";
          const pct = total > 0 ? Math.min(100, Math.round((paid / total) * 100)) : 0;
          const waNum = waNumber(inv.whatsapp || "");
          return (
            <div key={inv.id} className="ik-card"
              style={{ ["--i" as any]: Math.min(idx, 8), background: "#101018", border: `1px solid ${overdue ? "rgba(239,68,68,.5)" : "#262635"}`, borderRadius: 28, padding: 24, boxShadow: "0 22px 44px rgba(0,0,0,.42)", position: "relative", overflow: "hidden" }}>
              <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 5, background: color }} />

              <div style={{ display: "flex", justifyContent: "space-between", gap: 18, flexWrap: "wrap", position: "relative" }}>
                <div style={{ display: "flex", gap: 15, minWidth: 260, flex: 1 }}>
                  <span style={{ width: 54, height: 54, borderRadius: 18, display: "grid", placeItems: "center", fontWeight: 800, fontSize: 22, background: "#1a1a28", color: ACCENT, border: "1px solid rgba(255,200,55,.35)", flexShrink: 0 }}>
                    {clientOf(inv).charAt(0).toUpperCase()}
                  </span>
                  <div style={{ minWidth: 0 }}>
                    <p style={{ margin: 0, fontSize: 17.5, fontWeight: 800, color: "#fff" }}>{clientOf(inv)}</p>
                    <p style={{ margin: "3px 0 0", fontSize: 12.5, fontWeight: 800, letterSpacing: 1, color: "#9a9aa8" }}>{numberOf(inv)}</p>
                    <p style={{ margin: "8px 0 0", fontSize: 13, fontWeight: 650, color: "#c9c9d6" }}>🌍 {inv.country}{inv.email ? ` • ✉ ${inv.email}` : ""}</p>
                    <p style={{ margin: "4px 0 0", fontSize: 13, fontWeight: 650, color: overdue ? "#fca5a5" : "#9a9aa8" }}>
                      {overdue ? "🚨" : "📅"} {t.due}: <b>{dueOf(inv)}</b> • {taxLabelOf(inv)} • {paymentOf(inv)}
                    </p>
                    {(inv.items || []).length > 0 && (
                      <div style={{ marginTop: 12, display: "grid", gap: 6, background: "rgba(0,0,0,.28)", border: "1px solid #262635", borderRadius: 16, padding: "11px 14px" }}>
                        {(inv.items || []).map((it: any, i: number) => (
                          <div key={i} style={{ display: "flex", justifyContent: "space-between", gap: 24, fontSize: 13, fontWeight: 650, color: "#dcdce6" }}>
                            <span>{it.name} <span style={{ color: "#8b8b9c" }}>×{it.qty ?? it.quantity ?? 1}</span></span>
                            <b style={{ fontVariantNumeric: "tabular-nums" }}>{money(currency, (it.qty ?? it.quantity ?? 1) * (it.price ?? it.unitPrice ?? it.harga ?? 0))}</b>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div style={{ textAlign: "right" }}>
                  <div style={{ display: "flex", gap: 7, justifyContent: "flex-end", flexWrap: "wrap" }}>
                    {overdue && <span style={{ borderRadius: 999, padding: "5px 13px", fontSize: 11, fontWeight: 800, letterSpacing: .5, background: "#ef4444", color: "#fff" }}>🚨 {x.overdue}</span>}
                    <span style={{ borderRadius: 999, padding: "5px 14px", fontSize: 11, fontWeight: 800, letterSpacing: .5, background: color + "1f", color, border: `1px solid ${color}55` }}>{badgeText(status)}</span>
                  </div>
                  <p style={{ margin: "14px 0 0", fontSize: 29, fontWeight: 800, color: "#fff", letterSpacing: -0.6, lineHeight: 1, fontVariantNumeric: "tabular-nums" }}>{money(currency, total)}</p>
                  <p style={{ margin: "8px 0 0", fontSize: 13, fontWeight: 700, color: "#9a9aa8", lineHeight: 1.6 }}>
                    {t.paidLabel}: <b style={{ color: "#34d399" }}>{money(currency, paid)}</b><br />
                    {t.remaining}: <b style={{ color: remainingOf(inv) > 0 ? "#fb7185" : "#34d399" }}>{money(currency, remainingOf(inv))}</b>
                  </p>
                </div>
              </div>

              <div style={{ marginTop: 18, display: "flex", alignItems: "center", gap: 12, position: "relative" }}>
                <div style={{ flex: 1, height: 11, borderRadius: 999, background: "#1c1c27", overflow: "hidden" }}>
                  <div className="il-bar" style={{ width: `${pct}%`, height: "100%", borderRadius: 999, background: color, animationDelay: `${idx * 60}ms` }} />
                </div>
                <span style={{ fontSize: 13, fontWeight: 800, color, minWidth: 42, textAlign: "right" }}>{pct}%</span>
              </div>

              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 18, position: "relative" }}>
                {status !== "paid" && (
                  <button style={{ ...btn, padding: "11px 20px", background: "#34d399", color: "#04150f", border: "none" }} onClick={() => update(inv.id, { paidAmount: total })}>✅ {t.markPaid}</button>
                )}
                {status !== "paid" && (
                  <button style={{ ...btn, background: "rgba(251,191,36,.12)", color: "#fbbf24", border: "1px solid rgba(251,191,36,.45)" }} onClick={() => partial(inv)}>🌓 {t.partialPayment}</button>
                )}
                {waNum && (
                  <a href={`https://wa.me/${waNum}?text=${encodeURIComponent(x.wa(numberOf(inv), money(currency, total), dueOf(inv)))}`} target="_blank" rel="noopener noreferrer"
                    style={{ ...btn, background: "#22c55e", color: "#04150a", border: "none", textDecoration: "none" }}>💬 {t.whatsapp}</a>
                )}
                <span style={{ flex: 1 }} />
                <button style={btn} onClick={() => window.print()}>🖨 {t.downloadPdf}</button>
                {inv.email && <a href={`mailto:${encodeURIComponent(inv.email)}?subject=${encodeURIComponent(x.subject(numberOf(inv)))}`} style={{ ...btn, textDecoration: "none" }}>✉ {t.email}</a>}
                {paid > 0 && <button style={btn} onClick={() => update(inv.id, { paidAmount: 0 })}>↩ {t.markUnpaid}</button>}
                <button style={{ ...btn, background: "rgba(251,113,133,.08)", color: "#fb7185", border: "1px solid rgba(251,113,133,.4)" }}
                  onClick={() => confirm(t.confirmDelete) && setInvoices(invoices.filter((y: any) => y.id !== inv.id))}>🗑 {t.delete}</button>
              </div>
            </div>
          );
        })}
      </div>

      {shown.length === 0 && (
        <div className="ik-pop" style={{ textAlign: "center", padding: "54px 24px", borderRadius: 28, border: "1.5px dashed rgba(255,200,55,.4)", background: "linear-gradient(155deg, rgba(255,200,55,.07), #101018)", position: "relative" }}>
          <p className="ik-floaty" style={{ margin: 0, fontSize: 56, display: "inline-block" }}>🧾</p>
          <p style={{ margin: "14px 0 0", fontSize: 19, fontWeight: 800, color: "#fff" }}>{t.noInvoices}</p>
          <p style={{ margin: "7px 0 0", fontSize: 13.5, fontWeight: 650, color: "#9a9aa8" }}>{x.emptyDesc}</p>
          {(search || filter !== "all") && (
            <button onClick={() => { setSearch(""); setFilter("all"); }}
              style={{ marginTop: 18, padding: "11px 22px", borderRadius: 999, border: "1px solid rgba(255,200,55,.55)", background: "rgba(255,200,55,.12)", color: ACCENT, fontWeight: 800, cursor: "pointer" }}>
              ↩ {x.reset}
            </button>
          )}
        </div>
      )}
    </div>
  );
}