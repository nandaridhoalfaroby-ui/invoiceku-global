"use client";
import { useEffect, useState } from "react";
import {
  Inv, totalOf, paidOf, remainingOf, statusOf, clientOf, numberOf,
  currencyOf, money, groupByCurrency,
} from "../lib/invoice";
import { ui, UiLang } from "../lib/i18n";

/* eslint-disable @typescript-eslint/no-explicit-any */
const extra = {
  id: { totalPaid: "TOTAL TERBAYAR", totalInvoiced: "TOTAL INVOICE", outstanding: "BELUM TERBAYAR", grouped: "Dikelompokkan per mata uang, tidak dicampur.", allCreated: "Semua invoice yang pernah dibuat.", waiting: "Masih menunggu pembayaran.", recent: "Invoice Terbaru", total: "total", invoicesWord: "invoice", paidWord: "lunas", partialWord: "sebagian", unpaidWord: "belum lunas", paidPrefix: "terbayar", noPayments: "Belum ada pembayaran", noInvoices: "Belum ada invoice", allSettled: "Semua lunas", hello: "Halo, Bos 👋", sub: "Ini ringkasan uang masuk dan tagihanmu hari ini.", collected: "invoice lunas", viewAll: "Lihat Semua →", emptyTitle: "Belum ada invoice sama sekali", emptyDesc: "Buat invoice pertamamu sekarang, dashboard ini langsung hidup.", createFirst: "➕ Buat Invoice Pertama" },
  en: { totalPaid: "TOTAL PAID", totalInvoiced: "TOTAL INVOICED", outstanding: "OUTSTANDING", grouped: "Grouped by currency, nothing mixed.", allCreated: "All invoices ever created.", waiting: "Still waiting to be paid.", recent: "Recent Invoices", total: "total", invoicesWord: "invoices", paidWord: "paid", partialWord: "partial", unpaidWord: "unpaid", paidPrefix: "paid", noPayments: "No payments yet", noInvoices: "No invoices yet", allSettled: "All settled", hello: "Hello, Boss 👋", sub: "Here is your money in and outstanding bills today.", collected: "invoices paid", viewAll: "View All →", emptyTitle: "No invoices at all yet", emptyDesc: "Create your first invoice now and this dashboard comes alive.", createFirst: "➕ Create First Invoice" },
} as const;
const CUR_FLAG: Record<string, string> = { IDR: "🇮🇩", USD: "🇺🇸", JPY: "🇯🇵", SGD: "🇸🇬", MYR: "🇲🇾", GBP: "🇬🇧", AUD: "🇦🇺" };
const SPRING = "cubic-bezier(0.32,0.72,0,1)";
const ACCENT = "#FFC837";

function MoneyLines({ rows, emptyText, color, big }: { rows: [string, number][]; emptyText: string; color: string; big?: boolean }) {
  if (rows.length === 0)
    return <p style={{ margin: "12px 0 0", fontSize: 23, fontWeight: 800, color: "#8b8b9c" }}>{emptyText}</p>;
  return (
    <div style={{ marginTop: 12, display: "grid", gap: 7 }}>
      {rows.map(([currency, amount], i) => (
        <div key={currency} className="ik-rise" style={{ animationDelay: `${i * 60}ms`, display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 12 }}>
          <span style={{ background: "#14141e", color: "#b6b6c8", border: "1px solid #2a2a3c", borderRadius: 999, padding: "3px 10px", fontSize: 10.5, fontWeight: 800, letterSpacing: 1.5 }}>{CUR_FLAG[currency] || "💱"} {currency}</span>
          <span style={{ fontSize: i === 0 ? (big ? 30 : 25) : 17, fontWeight: 800, color: i === 0 ? "#fff" : "#c9c9d6", letterSpacing: -0.4, fontVariantNumeric: "tabular-nums" }}>{money(currency, amount)}</span>
        </div>
      ))}
    </div>
  );
}

export default function Dashboard({ invoices, setPage, lang }: { invoices: Inv[]; t?: any; setPage?: (p: string) => void; lang?: UiLang }) {
  const t = ui[lang || "en"] || ui.en;
  const x = extra[lang || "en"] || extra.en;

  const paidCount = invoices.filter((i) => statusOf(i) === "paid").length;
  const partialCount = invoices.filter((i) => statusOf(i) === "partial").length;
  const unpaidCount = invoices.filter((i) => statusOf(i) === "unpaid").length;
  const paidPct = invoices.length ? Math.round((paidCount / invoices.length) * 100) : 0;
  // Invoice baru ada di depan array
  const recent = invoices.slice(0, 5);
  const badgeText = (s: string) => (s === "paid" ? t.badgePaid : s === "partial" ? t.badgePartial : t.badgeUnpaid);
  const today = new Date().toLocaleDateString(lang === "id" ? "id-ID" : "en-US", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

  const [shownPct, setShownPct] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShownPct(paidPct);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const dur = 900;
    const tick = (now: number) => {
      const p = Math.min((now - start) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 4);
      setShownPct(Math.round(paidPct * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [paidPct]);

  const cards = [
    { icon: "💰", label: x.totalPaid, rows: groupByCurrency(invoices, paidOf), empty: x.noPayments, note: x.grouped, color: "#34d399", big: true },
    { icon: "🧾", label: x.totalInvoiced, rows: groupByCurrency(invoices, totalOf), empty: x.noInvoices, note: x.allCreated, color: ACCENT, big: false },
    { icon: "⏳", label: x.outstanding, rows: groupByCurrency(invoices, remainingOf), empty: x.allSettled, note: x.waiting, color: "#fb7185", big: false },
  ];

  return (
    <div style={{ display: "grid", gap: 20, position: "relative" }}>
      <style>{`
        .db-row{transition:transform .32s ${SPRING},border-color .25s ease}
        @media(hover:hover){.db-row:hover{transform:translateX(5px)} .db-row:hover .db-arrow{transform:translateX(4px);color:#FFC837}}
        .db-row:active{transform:scale(.99)}
        .db-arrow{transition:transform .32s ${SPRING},color .2s ease;display:inline-block}
        .db-icon{transition:transform .38s ${SPRING}}
        @media(hover:hover){.ik-card:hover .db-icon{transform:rotate(-8deg) scale(1.1)}}
        @keyframes db-bar{from{width:0}}
        .db-bar{animation:db-bar .9s ${SPRING} both}
      `}</style>

      <div style={{ position: "absolute", top: -80, right: -40, width: 520, height: 360, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,200,55,.16), transparent 70%)", pointerEvents: "none" }} />

      <div className="ik-rise" style={{ position: "relative", overflow: "hidden", borderRadius: 30, padding: "28px 30px", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 22, flexWrap: "wrap", background: "linear-gradient(120deg, rgba(255,200,55,.20), rgba(249,115,22,.10) 50%, #101018)", border: "1px solid rgba(255,200,55,.45)", boxShadow: "0 26px 54px rgba(0,0,0,.48)" }}>
        <div style={{ position: "relative" }}>
          <p className="ik-rise" style={{ margin: 0, fontSize: 11, fontWeight: 800, letterSpacing: 3.5, color: ACCENT }}>INVOICEKU GLOBAL • {today.toUpperCase()}</p>
          <h1 className="ik-rise" style={{ animationDelay: "60ms", margin: "8px 0 0", fontSize: 42, fontWeight: 800, letterSpacing: -1.3, color: "#fff", lineHeight: 1 }}>{x.hello}</h1>
          <p className="ik-rise" style={{ animationDelay: "120ms", margin: "10px 0 0", fontSize: 14.5, fontWeight: 650, color: "#d8d8e2" }}>{x.sub}</p>
          <div style={{ display: "flex", gap: 8, marginTop: 16, flexWrap: "wrap" }}>
            {([
              [`${invoices.length} ${x.invoicesWord}`, ACCENT],
              [`✅ ${paidCount} ${x.paidWord}`, "#34d399"],
              [`🌓 ${partialCount} ${x.partialWord}`, "#fbbf24"],
              [`⏳ ${unpaidCount} ${x.unpaidWord}`, "#fb7185"],
            ] as [string, string][]).map(([text, color], i) => (
              <button key={text} onClick={() => setPage?.("invoice")} className="ik-pop"
                style={{ animationDelay: `${180 + i * 60}ms`, background: color + "1f", color, border: `1px solid ${color}55`, borderRadius: 999, padding: "7px 15px", fontSize: 12.5, fontWeight: 800, cursor: setPage ? "pointer" : "default" }}>{text}</button>
            ))}
          </div>
        </div>

        <div className="ik-pop" style={{ animationDelay: "160ms", display: "flex", alignItems: "center", gap: 20, position: "relative", flexWrap: "wrap" }}>
          <div style={{ width: 132, height: 132, borderRadius: "50%", display: "grid", placeItems: "center", background: `conic-gradient(#34d399 ${shownPct * 3.6}deg, #262633 0deg)` }}>
            <div style={{ width: 104, height: 104, borderRadius: "50%", background: "#0d0d14", display: "grid", placeItems: "center", textAlign: "center" }}>
              <div>
                <p style={{ margin: 0, fontSize: 28, fontWeight: 800, color: "#34d399", lineHeight: 1, fontVariantNumeric: "tabular-nums" }}>{shownPct}%</p>
                <p style={{ margin: "4px 0 0", fontSize: 10.5, fontWeight: 700, color: "#9a9aa8", lineHeight: 1.3 }}>{paidCount}/{invoices.length}<br />{x.collected}</p>
              </div>
            </div>
          </div>
          {setPage && (
            <button onClick={() => setPage("buat")}
              style={{ background: "linear-gradient(135deg,#FFC837,#f97316)", color: "#18181b", border: "none", borderRadius: 999, padding: "16px 28px", fontSize: 15, fontWeight: 800, cursor: "pointer", boxShadow: "0 16px 34px rgba(249,115,22,.4)" }}>
              ➕ {t.create}
            </button>
          )}
        </div>
      </div>

      <div className="ik-stagger" style={{ display: "grid", gap: 16, gridTemplateColumns: "repeat(auto-fit,minmax(250px,1fr))", position: "relative" }}>
        {cards.map((c, i) => (
          <div key={c.label} className="ik-card"
            style={{ ["--i" as any]: i, borderRadius: 28, padding: 24, position: "relative", overflow: "hidden",
              background: `linear-gradient(150deg, ${c.color}1a, #101018 58%)`,
              border: `1px solid ${c.color}40`,
              boxShadow: "0 22px 44px rgba(0,0,0,.42)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 11, position: "relative" }}>
              <span className="db-icon" style={{ width: 44, height: 44, borderRadius: 15, display: "grid", placeItems: "center", fontSize: 20, background: "#1a1a28", border: `1px solid ${c.color}55` }}>{c.icon}</span>
              <p style={{ margin: 0, fontSize: 11.5, fontWeight: 800, letterSpacing: 2, color: "#e2e2ec" }}>{c.label}</p>
              {c.label === x.outstanding && unpaidCount > 0 && <span className="ik-dot" style={{ width: 8, height: 8, borderRadius: 99, background: "#fb7185" }} />}
            </div>
            <div style={{ position: "relative" }}><MoneyLines rows={c.rows} emptyText={c.empty} color={c.color} big={c.big} /></div>
            <p style={{ margin: "15px 0 0", fontSize: 12, fontWeight: 700, color: "#9a9aa8", position: "relative" }}>{c.note}</p>
          </div>
        ))}
      </div>

      <div className="ik-rise" style={{ animationDelay: "140ms", background: "linear-gradient(160deg, rgba(255,200,55,.06), #0e0e14 55%)", border: "1px solid #2b2b3a", borderRadius: 28, padding: 24, boxShadow: "0 24px 48px rgba(0,0,0,.44)", position: "relative" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
          <h2 style={{ margin: 0, fontSize: 21, fontWeight: 800, color: "#fff" }}>🕘 {x.recent}</h2>
          <div style={{ display: "flex", gap: 9, alignItems: "center" }}>
            <span style={{ background: "linear-gradient(135deg,#FFC837,#f97316)", color: "#18181b", borderRadius: 999, padding: "5px 14px", fontSize: 11.5, fontWeight: 800 }}>{invoices.length} {x.total}</span>
            {setPage && invoices.length > 0 && (
              <button onClick={() => setPage("invoice")} style={{ background: "#1a1a26", color: ACCENT, border: "1px solid rgba(255,200,55,.45)", borderRadius: 999, padding: "7px 15px", fontSize: 12.5, fontWeight: 800, cursor: "pointer" }}>{x.viewAll}</button>
            )}
          </div>
        </div>

        {recent.length === 0 ? (
          <div className="ik-pop" style={{ marginTop: 18, textAlign: "center", padding: "46px 24px", borderRadius: 24, border: "1.5px dashed rgba(255,200,55,.45)", background: "linear-gradient(155deg, rgba(255,200,55,.08), #0b0b11)" }}>
            <p className="ik-floaty" style={{ margin: 0, fontSize: 56, display: "inline-block" }}>🚀</p>
            <p style={{ margin: "14px 0 0", fontSize: 19, fontWeight: 800, color: "#fff" }}>{x.emptyTitle}</p>
            <p style={{ margin: "7px auto 0", fontSize: 13.5, fontWeight: 650, color: "#9a9aa8", maxWidth: 380, lineHeight: 1.55 }}>{x.emptyDesc}</p>
            {setPage && (
              <button onClick={() => setPage("buat")} style={{ marginTop: 20, background: "linear-gradient(135deg,#FFC837,#f97316)", color: "#18181b", border: "none", borderRadius: 999, padding: "14px 26px", fontSize: 14.5, fontWeight: 800, cursor: "pointer", boxShadow: "0 14px 30px rgba(249,115,22,.38)" }}>{x.createFirst}</button>
            )}
          </div>
        ) : (
          <div className="ik-stagger" style={{ marginTop: 18, display: "grid", gap: 11 }}>
            {recent.map((inv, idx) => {
              const status = statusOf(inv), currency = currencyOf(inv);
              const color = status === "paid" ? "#34d399" : status === "partial" ? "#fbbf24" : "#fb7185";
              const pct = totalOf(inv) > 0 ? Math.min(100, Math.round((paidOf(inv) / totalOf(inv)) * 100)) : 0;
              return (
                <div key={String(inv.id ?? idx)} className="db-row"
                  onClick={() => setPage?.("invoice")}
                  onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setPage?.("invoice"); } }}
                  role={setPage ? "button" : undefined} tabIndex={setPage ? 0 : undefined}
                  style={{ ["--i" as any]: idx, background: "#0a0a10", border: "1px solid #23232f", borderRadius: 20, padding: "15px 18px", cursor: setPage ? "pointer" : "default" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 13, minWidth: 0 }}>
                      <span style={{ width: 44, height: 44, flexShrink: 0, borderRadius: 15, display: "grid", placeItems: "center", fontWeight: 800, fontSize: 17, background: "#1a1a28", color: ACCENT, border: "1px solid rgba(255,200,55,.35)" }}>
                        {clientOf(inv).charAt(0).toUpperCase()}
                      </span>
                      <div style={{ minWidth: 0 }}>
                        <p style={{ margin: 0, fontSize: 15, fontWeight: 800, color: "#fff", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{clientOf(inv)}</p>
                        <p style={{ margin: "3px 0 0", fontSize: 12, fontWeight: 700, color: "#9a9aa8" }}>
                          {numberOf(inv)} • {CUR_FLAG[currency] || "💱"} {currency}{status === "partial" ? ` • ${x.paidPrefix} ${money(currency, paidOf(inv))}` : ""}
                        </p>
                      </div>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <span style={{ fontWeight: 800, fontSize: 16.5, color: "#fff", fontVariantNumeric: "tabular-nums" }}>{money(currency, totalOf(inv))}</span>
                      <span style={{ borderRadius: 999, padding: "5px 13px", fontSize: 10.5, fontWeight: 800, background: color + "1f", color, border: `1px solid ${color}55` }}>{badgeText(status)}</span>
                      <span className="db-arrow" style={{ color: "#6b6b7c", fontWeight: 800 }}>›</span>
                    </div>
                  </div>
                  <div style={{ marginTop: 13, display: "flex", alignItems: "center", gap: 11 }}>
                    <div style={{ flex: 1, height: 8, borderRadius: 999, background: "#1c1c27", overflow: "hidden" }}>
                      <div className="db-bar" style={{ width: `${pct}%`, height: "100%", borderRadius: 999, background: color, animationDelay: `${idx * 70}ms` }} />
                    </div>
                    <span style={{ fontSize: 12, fontWeight: 800, color, minWidth: 38, textAlign: "right" }}>{pct}%</span>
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