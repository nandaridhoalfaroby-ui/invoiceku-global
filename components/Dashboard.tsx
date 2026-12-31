"use client";
import { useState } from "react";
import {
  Inv, totalOf, paidOf, remainingOf, statusOf, clientOf, numberOf,
  currencyOf, money, groupByCurrency,
} from "../lib/invoice";
import { ui, UiLang } from "../lib/i18n";

const extra = {
  id: { totalPaid: "TOTAL TERBAYAR", totalInvoiced: "TOTAL INVOICE", outstanding: "BELUM TERBAYAR", grouped: "Dikelompokkan per mata uang, tidak dicampur.", allCreated: "Semua invoice yang pernah dibuat.", waiting: "Masih menunggu pembayaran.", recent: "Invoice Terbaru", total: "total", invoicesWord: "invoice", paidWord: "lunas", partialWord: "sebagian", unpaidWord: "belum lunas", paidPrefix: "terbayar", noPayments: "Belum ada pembayaran", noInvoices: "Belum ada invoice", allSettled: "Semua lunas 🎉", hello: "Halo, Bos 👋", sub: "Ini ringkasan uang masuk dan tagihanmu hari ini.", collected: "invoice lunas", viewAll: "Lihat Semua →", emptyTitle: "Belum ada invoice sama sekali", emptyDesc: "Buat invoice pertamamu sekarang, dashboard ini langsung hidup.", createFirst: "➕ Buat Invoice Pertama" },
  en: { totalPaid: "TOTAL PAID", totalInvoiced: "TOTAL INVOICED", outstanding: "OUTSTANDING", grouped: "Grouped by currency, nothing mixed.", allCreated: "All invoices ever created.", waiting: "Still waiting to be paid.", recent: "Recent Invoices", total: "total", invoicesWord: "invoices", paidWord: "paid", partialWord: "partial", unpaidWord: "unpaid", paidPrefix: "paid", noPayments: "No payments yet", noInvoices: "No invoices yet", allSettled: "All settled 🎉", hello: "Hello, Boss 👋", sub: "Here is your money in and outstanding bills today.", collected: "invoices paid", viewAll: "View All →", emptyTitle: "No invoices at all yet", emptyDesc: "Create your first invoice now and this dashboard comes alive.", createFirst: "➕ Create First Invoice" },
} as const;
const CUR_FLAG: Record<string, string> = { IDR: "🇮🇩", USD: "🇺🇸", JPY: "🇯🇵", SGD: "🇸🇬", MYR: "🇲🇾", GBP: "🇬🇧", AUD: "🇦🇺" };

function MoneyLines({ rows, emptyText, color, big }: { rows: [string, number][]; emptyText: string; color: string; big?: boolean }) {
  if (rows.length === 0)
    return <p style={{ margin: "12px 0 0", fontSize: 23, fontWeight: 900, color: "#8b8b9c" }}>{emptyText}</p>;
  return (
    <div style={{ marginTop: 12, display: "grid", gap: 7 }}>
      {rows.map(([currency, amount], i) => (
        <div key={currency} style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 12 }}>
          <span style={{ background: color + "2b", color, border: `1px solid ${color}55`, borderRadius: 999, padding: "3px 10px", fontSize: 10.5, fontWeight: 950, letterSpacing: 1.5 }}>{CUR_FLAG[currency] || "💱"} {currency}</span>
          <span style={{ fontSize: i === 0 ? (big ? 30 : 25) : 17, fontWeight: 950, color: i === 0 ? "#fff" : "#c9c9d6", letterSpacing: -0.4 }}>{money(currency, amount)}</span>
        </div>
      ))}
    </div>
  );
}

export default function Dashboard({ invoices, setPage, lang }: { invoices: Inv[]; t?: any; setPage?: (p: string) => void; lang?: UiLang }) {
  const t = ui[lang || "en"] || ui.en;
  const x = extra[lang || "en"] || extra.en;
  const [hover, setHover] = useState<string | null>(null);
  const paidCount = invoices.filter((i) => statusOf(i) === "paid").length;
  const partialCount = invoices.filter((i) => statusOf(i) === "partial").length;
  const unpaidCount = invoices.filter((i) => statusOf(i) === "unpaid").length;
  const paidPct = invoices.length ? Math.round((paidCount / invoices.length) * 100) : 0;
  const recent = invoices.slice(-5).reverse();
  const badgeText = (s: string) => (s === "paid" ? t.badgePaid : s === "partial" ? t.badgePartial : t.badgeUnpaid);
  const today = new Date().toLocaleDateString(lang === "id" ? "id-ID" : "en-US", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

  const cards = [
    { icon: "💰", label: x.totalPaid, rows: groupByCurrency(invoices, paidOf), empty: x.noPayments, note: x.grouped, color: "#34d399", big: true },
    { icon: "🧾", label: x.totalInvoiced, rows: groupByCurrency(invoices, totalOf), empty: x.noInvoices, note: x.allCreated, color: "#FFC837", big: false },
    { icon: "⏳", label: x.outstanding, rows: groupByCurrency(invoices, remainingOf), empty: x.allSettled, note: x.waiting, color: "#fb7185", big: false },
  ];

  return (
    <div style={{ display: "grid", gap: 20, position: "relative" }}>
      <div style={{ position: "absolute", top: -80, right: -40, width: 520, height: 360, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,200,55,.22), transparent 70%)", pointerEvents: "none" }} />
      <div style={{ position: "absolute", top: 340, left: -90, width: 400, height: 320, borderRadius: "50%", background: "radial-gradient(circle, rgba(52,211,153,.13), transparent 70%)", pointerEvents: "none" }} />

      {/* HERO */}
      <div style={{ position: "relative", overflow: "hidden", borderRadius: 30, padding: "28px 30px", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 22, flexWrap: "wrap", background: "linear-gradient(120deg, rgba(255,200,55,.26), rgba(249,115,22,.14) 45%, rgba(236,72,153,.10) 75%, #101018)", border: "1px solid rgba(255,200,55,.5)", boxShadow: "0 26px 54px rgba(0,0,0,.48)" }}>
        <div style={{ position: "absolute", right: 130, top: -46, fontSize: 150, opacity: .09, pointerEvents: "none" }}>🧾</div>
        <div style={{ position: "relative" }}>
          <p style={{ margin: 0, fontSize: 11, fontWeight: 950, letterSpacing: 3.5, color: "#FFC837" }}>INVOICEKU GLOBAL • {today.toUpperCase()}</p>
          <h1 style={{ margin: "8px 0 0", fontSize: 42, fontWeight: 950, letterSpacing: -1.3, color: "#fff", lineHeight: 1 }}>{x.hello}</h1>
          <p style={{ margin: "10px 0 0", fontSize: 14.5, fontWeight: 650, color: "#d8d8e2" }}>{x.sub}</p>
          <div style={{ display: "flex", gap: 8, marginTop: 16, flexWrap: "wrap" }}>
            {([
              [`${invoices.length} ${x.invoicesWord}`, "#FFC837"],
              [`✅ ${paidCount} ${x.paidWord}`, "#34d399"],
              [`🌓 ${partialCount} ${x.partialWord}`, "#fbbf24"],
              [`⏳ ${unpaidCount} ${x.unpaidWord}`, "#fb7185"],
            ] as [string, string][]).map(([text, color]) => (
              <button key={text} onClick={() => setPage?.("invoice")}
                style={{ background: color + "24", color, border: `1px solid ${color}66`, borderRadius: 999, padding: "7px 15px", fontSize: 12.5, fontWeight: 950, cursor: setPage ? "pointer" : "default" }}>{text}</button>
            ))}
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 20, position: "relative", flexWrap: "wrap" }}>
          <div style={{ width: 132, height: 132, borderRadius: "50%", display: "grid", placeItems: "center", background: `conic-gradient(#34d399 ${paidPct * 3.6}deg, #262633 0deg)`, boxShadow: "0 0 42px rgba(52,211,153,.38)" }}>
            <div style={{ width: 104, height: 104, borderRadius: "50%", background: "#0d0d14", display: "grid", placeItems: "center", textAlign: "center" }}>
              <div>
                <p style={{ margin: 0, fontSize: 28, fontWeight: 950, color: "#34d399", lineHeight: 1 }}>{paidPct}%</p>
                <p style={{ margin: "4px 0 0", fontSize: 10.5, fontWeight: 800, color: "#9a9aa8", lineHeight: 1.3 }}>{paidCount}/{invoices.length}<br />{x.collected}</p>
              </div>
            </div>
          </div>
          {setPage && (
            <button onClick={() => setPage("buat")}
              style={{ background: "linear-gradient(135deg,#FFC837,#f97316 60%,#ec4899)", color: "#1a0f02", border: "none", borderRadius: 999, padding: "16px 28px", fontSize: 15, fontWeight: 950, cursor: "pointer", boxShadow: "0 16px 34px rgba(249,115,22,.45)" }}>
              ➕ {t.create}
            </button>
          )}
        </div>
      </div>

      {/* CARDS */}
      <div style={{ display: "grid", gap: 16, gridTemplateColumns: "repeat(auto-fit,minmax(250px,1fr))", position: "relative" }}>
        {cards.map((c) => (
          <div key={c.label} onMouseEnter={() => setHover(c.label)} onMouseLeave={() => setHover(null)}
            style={{ borderRadius: 28, padding: 24, position: "relative", overflow: "hidden",
              background: `linear-gradient(150deg, ${c.color}${c.big ? "30" : "1e"}, #101018 58%)`,
              border: `1px solid ${c.color}${hover === c.label ? "99" : "4d"}`,
              boxShadow: hover === c.label ? `0 30px 56px rgba(0,0,0,.52), 0 0 34px ${c.color}30` : "0 22px 44px rgba(0,0,0,.42)",
              transform: hover === c.label ? "translateY(-4px)" : "none", transition: "all .25s ease" }}>
            <div style={{ position: "absolute", top: -44, right: -24, fontSize: 104, opacity: .10 }}>{c.icon}</div>
            <div style={{ display: "flex", alignItems: "center", gap: 11, position: "relative" }}>
              <span style={{ width: 44, height: 44, borderRadius: 15, display: "grid", placeItems: "center", fontSize: 20, background: `linear-gradient(135deg, ${c.color}, ${c.color}88)`, boxShadow: `0 12px 26px ${c.color}55` }}>{c.icon}</span>
              <p style={{ margin: 0, fontSize: 11.5, fontWeight: 950, letterSpacing: 2, color: "#e2e2ec" }}>{c.label}</p>
            </div>
            <div style={{ position: "relative" }}><MoneyLines rows={c.rows} emptyText={c.empty} color={c.color} big={c.big} /></div>
            <p style={{ margin: "15px 0 0", fontSize: 12, fontWeight: 700, color: "#9a9aa8", position: "relative" }}>{c.note}</p>
          </div>
        ))}
      </div>

      {/* RECENT */}
      <div style={{ background: "linear-gradient(160deg, rgba(255,200,55,.07), #0e0e14 55%)", border: "1px solid #2b2b3a", borderRadius: 28, padding: 24, boxShadow: "0 24px 48px rgba(0,0,0,.44)", position: "relative" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
          <h2 style={{ margin: 0, fontSize: 21, fontWeight: 950, color: "#fff" }}>🕘 {x.recent}</h2>
          <div style={{ display: "flex", gap: 9, alignItems: "center" }}>
            <span style={{ background: "linear-gradient(135deg,#FFC837,#f97316)", color: "#1a0f02", borderRadius: 999, padding: "5px 14px", fontSize: 11.5, fontWeight: 950 }}>{invoices.length} {x.total}</span>
            {setPage && invoices.length > 0 && (
              <button onClick={() => setPage("invoice")} style={{ background: "#1a1a26", color: "#FFC837", border: "1px solid rgba(255,200,55,.45)", borderRadius: 999, padding: "7px 15px", fontSize: 12.5, fontWeight: 900, cursor: "pointer" }}>{x.viewAll}</button>
            )}
          </div>
        </div>

        {recent.length === 0 ? (
          <div style={{ marginTop: 18, textAlign: "center", padding: "46px 24px", borderRadius: 24, border: "1.5px dashed rgba(255,200,55,.5)", background: "linear-gradient(155deg, rgba(255,200,55,.10), #0b0b11)" }}>
            <p style={{ margin: 0, fontSize: 56 }}>🚀</p>
            <p style={{ margin: "14px 0 0", fontSize: 19, fontWeight: 950, color: "#fff" }}>{x.emptyTitle}</p>
            <p style={{ margin: "7px auto 0", fontSize: 13.5, fontWeight: 650, color: "#9a9aa8", maxWidth: 380, lineHeight: 1.55 }}>{x.emptyDesc}</p>
            {setPage && (
              <button onClick={() => setPage("buat")} style={{ marginTop: 20, background: "linear-gradient(135deg,#FFC837,#f97316)", color: "#1a0f02", border: "none", borderRadius: 999, padding: "14px 26px", fontSize: 14.5, fontWeight: 950, cursor: "pointer", boxShadow: "0 14px 30px rgba(249,115,22,.42)" }}>{x.createFirst}</button>
            )}
          </div>
        ) : (
          <div style={{ marginTop: 18, display: "grid", gap: 11 }}>
            {recent.map((inv, idx) => {
              const status = statusOf(inv), currency = currencyOf(inv);
              const color = status === "paid" ? "#34d399" : status === "partial" ? "#fbbf24" : "#fb7185";
              const pct = totalOf(inv) > 0 ? Math.round((paidOf(inv) / totalOf(inv)) * 100) : 0;
              const key = String(inv.id ?? idx);
              return (
                <div key={key} onClick={() => setPage?.("invoice")}
                  onMouseEnter={() => setHover(key)} onMouseLeave={() => setHover(null)}
                  style={{ background: `linear-gradient(120deg, ${color}14, #0a0a10 55%)`, border: `1px solid ${hover === key ? color + "77" : "#23232f"}`, borderRadius: 20, padding: "15px 18px", cursor: setPage ? "pointer" : "default", transform: hover === key ? "translateX(5px)" : "none", transition: "all .22s ease" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 13 }}>
                      <span style={{ width: 44, height: 44, borderRadius: 15, display: "grid", placeItems: "center", fontWeight: 950, fontSize: 17, background: `linear-gradient(135deg, ${color}, ${color}88)`, color: "#0b0b11", boxShadow: `0 10px 22px ${color}4d` }}>
                        {clientOf(inv).charAt(0).toUpperCase()}
                      </span>
                      <div>
                        <p style={{ margin: 0, fontSize: 15, fontWeight: 950, color: "#fff" }}>{clientOf(inv)}</p>
                        <p style={{ margin: "3px 0 0", fontSize: 12, fontWeight: 750, color: "#9a9aa8" }}>
                          {numberOf(inv)} • {CUR_FLAG[currency] || "💱"} {currency}{status === "partial" ? ` • ${x.paidPrefix} ${money(currency, paidOf(inv))}` : ""}
                        </p>
                      </div>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <span style={{ fontWeight: 950, fontSize: 16.5, color: "#fff" }}>{money(currency, totalOf(inv))}</span>
                      <span style={{ borderRadius: 999, padding: "5px 13px", fontSize: 10.5, fontWeight: 950, background: color + "2b", color, border: `1px solid ${color}77` }}>{badgeText(status)}</span>
                      <span style={{ color: "#6b6b7c", fontWeight: 950 }}>›</span>
                    </div>
                  </div>
                  <div style={{ marginTop: 13, display: "flex", alignItems: "center", gap: 11 }}>
                    <div style={{ flex: 1, height: 8, borderRadius: 999, background: "#1c1c27", overflow: "hidden" }}>
                      <div style={{ width: `${pct}%`, height: "100%", borderRadius: 999, background: `repeating-linear-gradient(45deg, ${color} 0 9px, ${color}bb 9px 18px)`, transition: "width .7s ease" }} />
                    </div>
                    <span style={{ fontSize: 12, fontWeight: 950, color, minWidth: 38, textAlign: "right" }}>{pct}%</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}