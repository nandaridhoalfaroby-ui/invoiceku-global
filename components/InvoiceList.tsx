"use client";
import { useState } from "react";
import { totalOf, paidOf, remainingOf, statusOf, clientOf, numberOf, dueOf, currencyOf, paymentOf, taxLabelOf, money } from "../lib/invoice";
import { ui, UiLang } from "../lib/i18n";

/* eslint-disable @typescript-eslint/no-explicit-any */
const extra = {
  id: { subtitle: "Kelola, tagih, dan pantau semua invoice dalam satu tempat.", overdue: "LEWAT JATUH TEMPO", dueIn: "jatuh tempo", wa: (n: string, total: string, due: string) => `Halo, berikut invoice ${n} dengan total ${total}. Jatuh tempo: ${due}. Terima kasih 🙏`, subject: (n: string) => `Invoice ${n}`, found: "invoice ditemukan", emptyDesc: "Coba ubah kata pencarian atau filter statusnya." },
  en: { subtitle: "Manage, bill, and track every invoice in one place.", overdue: "OVERDUE", dueIn: "due", wa: (n: string, total: string, due: string) => `Hello, here is invoice ${n} totaling ${total}. Due date: ${due}. Thank you 🙏`, subject: (n: string) => `Invoice ${n}`, found: "invoices found", emptyDesc: "Try changing your search or status filter." },
} as const;

const btn: React.CSSProperties = { padding: "9px 16px", borderRadius: 999, fontSize: 13, fontWeight: 850, cursor: "pointer", background: "#17171f", color: "#e4e4e7", border: "1px solid #2e2e3c", transition: "all .2s ease" };

export default function InvoiceList({ invoices, setInvoices, lang }: any) {
  const t = ui[(lang as UiLang) || "en"] || ui.en;
  const x = extra[(lang as UiLang) || "en"] || extra.en;
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [hover, setHover] = useState<string | null>(null);

  const counts = {
    all: invoices.length,
    paid: invoices.filter((i: any) => statusOf(i) === "paid").length,
    partial: invoices.filter((i: any) => statusOf(i) === "partial").length,
    unpaid: invoices.filter((i: any) => statusOf(i) === "unpaid").length,
  };
  const shown = invoices.filter((inv: any) => {
    const q = search.toLowerCase();
    return (!q || clientOf(inv).toLowerCase().includes(q) || numberOf(inv).toLowerCase().includes(q)) &&
      (filter === "all" || statusOf(inv) === filter);
  });
  const update = (id: string, patch: any) =>
    setInvoices(invoices.map((inv: any) => (inv.id === id ? { ...inv, ...patch } : inv)));
  const partial = (inv: any) => {
    const remaining = remainingOf(inv);
    const input = prompt(`${t.partialPrompt} (${currencyOf(inv)}), ${t.remainingWord} ${money(currencyOf(inv), remaining)}`, String(remaining));
    if (input === null) return;
    const amount = Number(input.replace(/[^0-9.]/g, ""));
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
    ["all", t.all, "#38bdf8", counts.all],
    ["paid", t.paid, "#34d399", counts.paid],
    ["partial", t.partial, "#fbbf24", counts.partial],
    ["unpaid", t.unpaid, "#fb7185", counts.unpaid],
  ];

  return (
    <div style={{ display: "grid", gap: 18, position: "relative" }}>
      <div style={{ position: "absolute", top: -80, right: -40, width: 480, height: 340, borderRadius: "50%", background: "radial-gradient(circle, rgba(56,189,248,.20), transparent 70%)", pointerEvents: "none" }} />
      <div style={{ position: "absolute", top: 300, left: -90, width: 380, height: 300, borderRadius: "50%", background: "radial-gradient(circle, rgba(167,139,250,.13), transparent 70%)", pointerEvents: "none" }} />

      <div style={{ position: "relative" }}>
        <span style={{ fontSize: 11, fontWeight: 950, letterSpacing: 2.5, color: "#38bdf8" }}>INVOICEKU • BILLING</span>
        <h2 style={{ margin: "6px 0 0", fontSize: 40, fontWeight: 950, letterSpacing: -1.2, color: "#fff", lineHeight: 1 }}>🧾 {t.invoices}</h2>
        <p style={{ margin: "10px 0 0", fontSize: 14, fontWeight: 650, color: "#b6b6c4" }}>{x.subtitle}</p>
      </div>

      {/* SEARCH + CHIPS */}
      <div style={{ position: "relative", display: "grid", gap: 14, borderRadius: 24, padding: 18, background: "linear-gradient(150deg, rgba(56,189,248,.12), #101018 55%)", border: "1px solid rgba(56,189,248,.35)", boxShadow: "0 20px 40px rgba(0,0,0,.4)" }}>
        <div style={{ position: "relative" }}>
          <span style={{ position: "absolute", left: 16, top: "50%", transform: "translateY(-50%)", fontSize: 17 }}>🔍</span>
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t.searchPlaceholder}
            style={{ width: "100%", boxSizing: "border-box", background: "#0b0b11", color: "#fff", border: "1px solid #2e2e3e", borderRadius: 16, padding: "14px 16px 14px 46px", fontWeight: 650, fontSize: 14.5, outline: "none" }} />
          {search && <button onClick={() => setSearch("")} style={{ position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)", width: 30, height: 30, borderRadius: 99, border: "none", cursor: "pointer", background: "#23232f", color: "#fff", fontWeight: 900 }}>✕</button>}
        </div>
        <div style={{ display: "flex", gap: 9, flexWrap: "wrap", alignItems: "center" }}>
          {chips.map(([key, label, color, count]) => {
            const active = filter === key;
            return (
              <button key={key} onClick={() => setFilter(key)}
                style={{ padding: "9px 16px", borderRadius: 999, fontSize: 13, fontWeight: 900, cursor: "pointer", display: "flex", gap: 8, alignItems: "center",
                  background: active ? `linear-gradient(135deg, ${color}, ${color}99)` : "#17171f",
                  color: active ? "#0b0b11" : "#b6b6c4",
                  border: `1px solid ${active ? color : "#2e2e3c"}`,
                  boxShadow: active ? `0 10px 24px ${color}55` : "none", transition: "all .2s ease" }}>
                {label}
                <span style={{ background: active ? "rgba(0,0,0,.25)" : color + "26", color: active ? "#fff" : color, borderRadius: 999, padding: "1px 8px", fontSize: 11.5 }}>{count}</span>
              </button>
            );
          })}
          <span style={{ marginLeft: "auto", fontSize: 12.5, fontWeight: 800, color: "#8b8b9c" }}>{shown.length} {x.found}</span>
        </div>
      </div>

      {shown.map((inv: any) => {
        const total = totalOf(inv), paid = paidOf(inv), status = statusOf(inv), currency = currencyOf(inv);
        const overdue = isOverdue(inv);
        const color = overdue ? "#ef4444" : status === "paid" ? "#34d399" : status === "partial" ? "#fbbf24" : "#fb7185";
        const pct = total > 0 ? Math.round((paid / total) * 100) : 0;
        const waNum = (inv.whatsapp || "").replace(/[^0-9]/g, "");
        return (
          <div key={inv.id} onMouseEnter={() => setHover(inv.id)} onMouseLeave={() => setHover(null)}
            style={{ background: `linear-gradient(150deg, ${color}1c, #101018 48%)`, border: `1px solid ${color}${hover === inv.id ? "88" : "44"}`, borderRadius: 28, padding: 24, boxShadow: hover === inv.id ? `0 28px 54px rgba(0,0,0,.5), 0 0 0 1px ${color}33` : "0 22px 44px rgba(0,0,0,.42)", position: "relative", overflow: "hidden", transform: hover === inv.id ? "translateY(-3px)" : "none", transition: "all .25s ease" }}>
            <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 5, background: `linear-gradient(180deg, ${color}, ${color}44)` }} />
            <div style={{ position: "absolute", top: -50, right: -30, width: 170, height: 170, borderRadius: "50%", background: `radial-gradient(circle, ${color}33, transparent 70%)`, pointerEvents: "none" }} />

            <div style={{ display: "flex", justifyContent: "space-between", gap: 18, flexWrap: "wrap", position: "relative" }}>
              <div style={{ display: "flex", gap: 15, minWidth: 260, flex: 1 }}>
                <span style={{ width: 54, height: 54, borderRadius: 18, display: "grid", placeItems: "center", fontWeight: 950, fontSize: 22, background: `linear-gradient(135deg, ${color}, ${color}88)`, color: "#0b0b11", boxShadow: `0 12px 26px ${color}55`, flexShrink: 0 }}>
                  {clientOf(inv).charAt(0).toUpperCase()}
                </span>
                <div>
                  <p style={{ margin: 0, fontSize: 17.5, fontWeight: 950, color: "#fff" }}>{clientOf(inv)}</p>
                  <p style={{ margin: "3px 0 0", fontSize: 12.5, fontWeight: 900, letterSpacing: 1, color }}>{numberOf(inv)}</p>
                  <p style={{ margin: "8px 0 0", fontSize: 13, fontWeight: 650, color: "#c9c9d6" }}>🌍 {inv.country}{inv.email ? ` • ✉️ ${inv.email}` : ""}</p>
                  <p style={{ margin: "4px 0 0", fontSize: 13, fontWeight: 650, color: overdue ? "#fca5a5" : "#9a9aa8" }}>
                    {overdue ? "🚨" : "📅"} {t.due}: <b>{dueOf(inv)}</b> • {taxLabelOf(inv)} • {paymentOf(inv)}
                  </p>
                  {(inv.items || []).length > 0 && (
                    <div style={{ marginTop: 12, display: "grid", gap: 6, background: "rgba(0,0,0,.28)", border: "1px solid #262635", borderRadius: 16, padding: "11px 14px" }}>
                      {(inv.items || []).map((it: any, i: number) => (
                        <div key={i} style={{ display: "flex", justifyContent: "space-between", gap: 24, fontSize: 13, fontWeight: 650, color: "#dcdce6" }}>
                          <span>{it.name} <span style={{ color: "#8b8b9c" }}>×{it.qty ?? it.quantity ?? 1}</span></span>
                          <b>{money(currency, (it.qty ?? it.quantity ?? 1) * (it.price ?? it.unitPrice ?? it.harga ?? 0))}</b>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div style={{ textAlign: "right" }}>
                <div style={{ display: "flex", gap: 7, justifyContent: "flex-end", flexWrap: "wrap" }}>
                  {overdue && <span style={{ borderRadius: 999, padding: "5px 13px", fontSize: 11, fontWeight: 950, letterSpacing: .5, background: "#ef4444", color: "#fff", boxShadow: "0 8px 20px rgba(239,68,68,.5)" }}>🚨 {x.overdue}</span>}
                  <span style={{ borderRadius: 999, padding: "5px 14px", fontSize: 11, fontWeight: 950, letterSpacing: .5, background: color + "2b", color, border: `1px solid ${color}77` }}>{badgeText(status)}</span>
                </div>
                <p style={{ margin: "14px 0 0", fontSize: 29, fontWeight: 950, color: "#fff", letterSpacing: -0.6, lineHeight: 1 }}>{money(currency, total)}</p>
                <p style={{ margin: "8px 0 0", fontSize: 13, fontWeight: 750, color: "#9a9aa8" }}>
                  {t.paidLabel}: <b style={{ color: "#34d399" }}>{money(currency, paid)}</b><br />
                  {t.remaining}: <b style={{ color: remainingOf(inv) > 0 ? "#fb7185" : "#34d399" }}>{money(currency, remainingOf(inv))}</b>
                </p>
              </div>
            </div>

            <div style={{ marginTop: 18, display: "flex", alignItems: "center", gap: 12, position: "relative" }}>
              <div style={{ flex: 1, height: 11, borderRadius: 999, background: "#1c1c27", overflow: "hidden", border: "1px solid #2a2a3a" }}>
                <div style={{ width: `${pct}%`, height: "100%", borderRadius: 999, background: `repeating-linear-gradient(45deg, ${color} 0 10px, ${color}bb 10px 20px)`, boxShadow: `0 0 16px ${color}77`, transition: "width .7s ease" }} />
              </div>
              <span style={{ fontSize: 13, fontWeight: 950, color, minWidth: 42, textAlign: "right" }}>{pct}%</span>
            </div>

            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 18, position: "relative" }}>
              {status !== "paid" && (
                <button style={{ ...btn, padding: "11px 20px", background: "linear-gradient(135deg,#34d399,#059669)", color: "#04150f", border: "none", boxShadow: "0 12px 26px rgba(52,211,153,.35)" }} onClick={() => update(inv.id, { paidAmount: total })}>✅ {t.markPaid}</button>
              )}
              {status !== "paid" && (
                <button style={{ ...btn, background: "rgba(251,191,36,.14)", color: "#fbbf24", border: "1px solid rgba(251,191,36,.5)" }} onClick={() => partial(inv)}>🌓 {t.partialPayment}</button>
              )}
              {waNum && (
                <a href={`https://wa.me/${waNum}?text=${encodeURIComponent(x.wa(numberOf(inv), money(currency, total), dueOf(inv)))}`} target="_blank" rel="noreferrer"
                  style={{ ...btn, background: "linear-gradient(135deg,#22c55e,#15803d)", color: "#04150a", border: "none", textDecoration: "none" }}>💬 {t.whatsapp}</a>
              )}
              <span style={{ flex: 1 }} />
              <button style={btn} onClick={() => window.print()}>🖨️ {t.downloadPdf}</button>
              {inv.email && <a href={`mailto:${inv.email}?subject=${encodeURIComponent(x.subject(numberOf(inv)))}`} style={{ ...btn, textDecoration: "none" }}>✉️ {t.email}</a>}
              {paid > 0 && <button style={btn} onClick={() => update(inv.id, { paidAmount: 0 })}>↩️ {t.markUnpaid}</button>}
              <button style={{ ...btn, background: "rgba(251,113,133,.10)", color: "#fb7185", border: "1px solid rgba(251,113,133,.45)" }}
                onClick={() => confirm(t.confirmDelete) && setInvoices(invoices.filter((y: any) => y.id !== inv.id))}>🗑️ {t.delete}</button>
            </div>
          </div>
        );
      })}

      {shown.length === 0 && (
        <div style={{ textAlign: "center", padding: "54px 24px", borderRadius: 28, border: "1.5px dashed rgba(56,189,248,.45)", background: "linear-gradient(155deg, rgba(56,189,248,.10), #101018)", position: "relative" }}>
          <p style={{ margin: 0, fontSize: 56 }}>🧾</p>
          <p style={{ margin: "14px 0 0", fontSize: 19, fontWeight: 950, color: "#fff" }}>{t.noInvoices}</p>
          <p style={{ margin: "7px 0 0", fontSize: 13.5, fontWeight: 650, color: "#9a9aa8" }}>{x.emptyDesc}</p>
        </div>
      )}
    </div>
  );
}