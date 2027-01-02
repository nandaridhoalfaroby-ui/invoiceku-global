"use client";
import { useEffect, useRef, useState } from "react";
import { totalOf, paidOf, remainingOf, statusOf, clientOf, numberOf, dueOf, currencyOf, money } from "../lib/invoice";
import { ui, UiLang } from "../lib/i18n";

/* eslint-disable @typescript-eslint/no-explicit-any */
const extra = {
  id: { billedByCurrency: "Total Tagihan per Mata Uang", paidRevenue: "Terbayar", unpaidAmount: "Belum Terbayar", totalInvoices: "TOTAL INVOICE", paid: "LUNAS", partial: "SEBAGIAN", unpaid: "BELUM LUNAS", allCombined: "Semua mata uang digabung", fullySettled: "Sudah lunas penuh", partlyPaid: "Terbayar sebagian, masih terbuka", noPayment: "Belum ada pembayaran", download: "Unduh CSV / Excel", downloaded: "Terunduh!", subtitle: "Pantau uang masuk, yang nyangkut, dan performa tiap mata uang.", collected: "invoice lunas", empty: "Belum ada data laporan", emptyDesc: "Buat invoice pertamamu, laporan otomatis muncul di sini.", of: "dari", csv: ["Invoice", "Klien", "Negara", "Mata Uang", "Total", "Terbayar", "Sisa", "Status", "Jatuh Tempo"], status: { paid: "Lunas", partial: "Sebagian", unpaid: "Belum Lunas" } },
  en: { billedByCurrency: "Total Billed by Currency", paidRevenue: "Paid", unpaidAmount: "Unpaid", totalInvoices: "TOTAL INVOICES", paid: "PAID", partial: "PARTIAL", unpaid: "UNPAID", allCombined: "All currencies combined", fullySettled: "Fully settled", partlyPaid: "Partly paid, still open", noPayment: "No payment yet", download: "Download CSV / Excel", downloaded: "Downloaded!", subtitle: "Track money in, money stuck, and performance per currency.", collected: "invoices paid", empty: "No report data yet", emptyDesc: "Create your first invoice and reports will appear here.", of: "of", csv: ["Invoice", "Client", "Country", "Currency", "Total", "Paid", "Remaining", "Status", "Due"], status: { paid: "Paid", partial: "Partial", unpaid: "Unpaid" } },
} as const;
const CUR_FLAG: Record<string, string> = { IDR: "🇮🇩", USD: "🇺🇸", JPY: "🇯🇵", SGD: "🇸🇬", MYR: "🇲🇾", GBP: "🇬🇧", AUD: "🇦🇺" };
const SPRING = "cubic-bezier(0.32,0.72,0,1)";
const ACCENT = "#FFC837";

// Sel diawali = + - @ dieksekusi Excel sebagai rumus. Netralkan.
const csvCell = (c: any) => {
  const s = String(c ?? "");
  const safe = /^[=+\-@\t\r]/.test(s) ? "'" + s : s;
  return `"${safe.replace(/"/g, '""')}"`;
};

function useCountUp(target: number, dur = 900) {
  const [v, setV] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setV(target);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min((now - start) / dur, 1);
      setV(Math.round(target * (1 - Math.pow(1 - p, 4))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, dur]);
  return v;
}

function StatCard({ labelText, value, note, color, icon, i }: any) {
  const shown = useCountUp(value, 800 + i * 120);
  return (
    <div className="ik-card" style={{ ["--i" as any]: i, background: "#101018", border: `1px solid ${color}40`, borderRadius: 26, padding: 20, boxShadow: "0 20px 40px rgba(0,0,0,.4)", position: "relative", overflow: "hidden" }}>
      <span className="rp-icon" style={{ width: 42, height: 42, borderRadius: 14, display: "grid", placeItems: "center", fontSize: 19, background: "#1a1a28", border: `1px solid ${color}55`, position: "relative" }}>{icon}</span>
      <p style={{ margin: "14px 0 0", fontSize: 11.5, fontWeight: 800, letterSpacing: 1.2, color: "#d6d6e0", position: "relative" }}>{labelText}</p>
      <p style={{ margin: "4px 0 0", fontSize: 44, fontWeight: 800, color, lineHeight: 1, position: "relative", fontVariantNumeric: "tabular-nums" }}>{shown}</p>
      <p style={{ margin: "7px 0 0", fontSize: 12, fontWeight: 700, color: "#9a9aa8", position: "relative" }}>{note}</p>
    </div>
  );
}

export default function Report({ invoices, lang }: any) {
  const t = ui[(lang as UiLang) || "en"] || ui.en;
  const x = extra[(lang as UiLang) || "en"] || extra.en;
  const [done, setDone] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  const byCurrency = new Map<string, { billed: number; paid: number; count: number }>();
  for (const inv of invoices) {
    const cur = currencyOf(inv);
    if (!byCurrency.has(cur)) byCurrency.set(cur, { billed: 0, paid: 0, count: 0 });
    const row = byCurrency.get(cur)!;
    row.billed += totalOf(inv); row.paid += paidOf(inv); row.count++;
  }
  const paidCount = invoices.filter((i: any) => statusOf(i) === "paid").length;
  const partialCount = invoices.filter((i: any) => statusOf(i) === "partial").length;
  const unpaidCount = invoices.filter((i: any) => statusOf(i) === "unpaid").length;
  const paidPct = invoices.length ? Math.round((paidCount / invoices.length) * 100) : 0;
  const shownPct = useCountUp(paidPct);

  const downloadCsv = () => {
    const rows: any[][] = [
      x.csv,
      ...invoices.map((inv: any) => [numberOf(inv), clientOf(inv), inv.country, currencyOf(inv), totalOf(inv), paidOf(inv), remainingOf(inv), (x.status as any)[statusOf(inv)] || statusOf(inv), dueOf(inv)]),
    ];
    const csv = rows.map((r: any[]) => r.map(csvCell).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url; a.download = "invoiceku-report.csv"; a.click();
    URL.revokeObjectURL(url);
    setDone(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setDone(false), 2200);
  };

  const stats: [string, number, string, string, string][] = [
    [x.totalInvoices, invoices.length, x.allCombined, ACCENT, "🧾"],
    [x.paid, paidCount, x.fullySettled, "#34d399", "✅"],
    [x.partial, partialCount, x.partlyPaid, "#fbbf24", "🌓"],
    [x.unpaid, unpaidCount, x.noPayment, "#fb7185", "⏳"],
  ];

  return (
    <div style={{ display: "grid", gap: 18, position: "relative" }}>
      <style>{`
        .rp-icon{transition:transform .38s ${SPRING}}
        @media(hover:hover){.ik-card:hover .rp-icon{transform:rotate(-8deg) scale(1.1)}}
        @keyframes rp-bar{from{width:0}}
        .rp-bar{animation:rp-bar 1s ${SPRING} both}
      `}</style>

      <div style={{ position: "absolute", top: -80, right: -40, width: 480, height: 340, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,200,55,.14), transparent 70%)", pointerEvents: "none" }} />

      <div className="ik-rise" style={{ position: "relative", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 20, flexWrap: "wrap", borderRadius: 28, padding: "26px 28px", overflow: "hidden", background: "linear-gradient(120deg, rgba(255,200,55,.18), rgba(249,115,22,.08) 55%, #101018)", border: "1px solid rgba(255,200,55,.4)", boxShadow: "0 24px 50px rgba(0,0,0,.45)" }}>
        <div>
          <span className="ik-rise" style={{ display: "block", fontSize: 11, fontWeight: 800, letterSpacing: 2.5, color: ACCENT }}>INVOICEKU • ANALYTICS</span>
          <h2 className="ik-rise" style={{ animationDelay: "60ms", margin: "6px 0 0", fontSize: 40, fontWeight: 800, letterSpacing: -1.2, color: "#fff", lineHeight: 1 }}>📊 {t.reports}</h2>
          <p className="ik-rise" style={{ animationDelay: "120ms", margin: "10px 0 0", fontSize: 14, fontWeight: 650, color: "#c9c9d6", maxWidth: 460, lineHeight: 1.55 }}>{x.subtitle}</p>
        </div>
        <div className="ik-pop" style={{ animationDelay: "140ms", width: 132, height: 132, borderRadius: "50%", flexShrink: 0, display: "grid", placeItems: "center", background: `conic-gradient(#34d399 ${shownPct * 3.6}deg, #23232e 0deg)` }}>
          <div style={{ width: 104, height: 104, borderRadius: "50%", background: "#0d0d13", display: "grid", placeItems: "center", textAlign: "center" }}>
            <div>
              <p style={{ margin: 0, fontSize: 28, fontWeight: 800, color: "#34d399", lineHeight: 1, fontVariantNumeric: "tabular-nums" }}>{shownPct}%</p>
              <p style={{ margin: "4px 0 0", fontSize: 10.5, fontWeight: 700, color: "#9a9aa8", lineHeight: 1.3 }}>{paidCount} {x.of} {invoices.length}<br />{x.collected}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="ik-stagger" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(190px,1fr))", gap: 16, position: "relative" }}>
        {stats.map(([labelText, value, note, color, icon], i) => (
          <StatCard key={labelText} labelText={labelText} value={value} note={note} color={color} icon={icon} i={i} />
        ))}
      </div>

      <div style={{ position: "relative" }}>
        <h3 className="ik-rise" style={{ margin: "4px 0 14px", fontSize: 20, fontWeight: 800, color: "#fff" }}>🌍 {x.billedByCurrency}</h3>
        {byCurrency.size === 0 ? (
          <div className="ik-pop" style={{ textAlign: "center", padding: "48px 24px", borderRadius: 26, border: "1.5px dashed rgba(255,200,55,.4)", background: "linear-gradient(155deg, rgba(255,200,55,.07), #101018)" }}>
            <p className="ik-floaty" style={{ margin: 0, fontSize: 52, display: "inline-block" }}>📭</p>
            <p style={{ margin: "12px 0 0", fontSize: 18, fontWeight: 800, color: "#fff" }}>{x.empty}</p>
            <p style={{ margin: "6px 0 0", fontSize: 13.5, fontWeight: 650, color: "#9a9aa8" }}>{x.emptyDesc}</p>
          </div>
        ) : (
          <div className="ik-stagger" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(300px,1fr))", gap: 16 }}>
            {Array.from(byCurrency.entries()).map(([currency, row], idx) => {
              const pct = row.billed > 0 ? Math.min(100, Math.round((row.paid / row.billed) * 100)) : 0;
              return (
                <div key={currency} className="ik-card" style={{ ["--i" as any]: idx, borderRadius: 26, padding: 22, background: "#101018", border: "1px solid #262635", boxShadow: "0 22px 44px rgba(0,0,0,.42)", position: "relative", overflow: "hidden" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", position: "relative" }}>
                    <span style={{ display: "flex", alignItems: "center", gap: 8, background: "#14141e", color: "#e2e2ec", border: "1px solid #2a2a3c", borderRadius: 999, padding: "5px 13px", fontSize: 13, fontWeight: 800, letterSpacing: 1.5 }}>{CUR_FLAG[currency] || "💱"} {currency}</span>
                    <span style={{ fontSize: 12, fontWeight: 800, color: "#9a9aa8" }}>{row.count} invoice</span>
                  </div>
                  <p style={{ margin: "16px 0 0", fontSize: 27, fontWeight: 800, color: "#fff", letterSpacing: -0.5, position: "relative", fontVariantNumeric: "tabular-nums" }}>{money(currency, row.billed)}</p>
                  <div style={{ marginTop: 14, height: 18, borderRadius: 999, background: "#1c1c26", overflow: "hidden", position: "relative" }}>
                    <div className="rp-bar" style={{ width: `${pct}%`, height: "100%", borderRadius: 999, background: "#34d399", animationDelay: `${idx * 80}ms` }} />
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "end", marginTop: 12, position: "relative" }}>
                    <span style={{ fontSize: 12.5, fontWeight: 700, color: "#9a9aa8", lineHeight: 1.5 }}>{x.paidRevenue}<br /><b style={{ color: "#34d399", fontSize: 14 }}>{money(currency, row.paid)}</b></span>
                    <span className="ik-pop" style={{ animationDelay: `${300 + idx * 80}ms`, fontSize: 20, fontWeight: 800, color: "#34d399" }}>{pct}%</span>
                    <span style={{ fontSize: 12.5, fontWeight: 700, color: "#9a9aa8", textAlign: "right", lineHeight: 1.5 }}>{x.unpaidAmount}<br /><b style={{ color: "#fb7185", fontSize: 14 }}>{money(currency, row.billed - row.paid)}</b></span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <button onClick={downloadCsv} disabled={!invoices.length}
        style={{ justifySelf: "end", padding: "15px 30px", borderRadius: 999, fontWeight: 800, fontSize: 15, cursor: invoices.length ? "pointer" : "not-allowed", opacity: invoices.length ? 1 : .45,
          background: done ? "#22c55e" : "linear-gradient(135deg,#FFC837,#f97316)",
          color: done ? "#fff" : "#18181b", border: "none",
          boxShadow: "0 16px 34px rgba(249,115,22,.35)",
          transition: "background .3s ease, color .3s ease", position: "relative" }}>
        <span key={String(done)} className="ik-pop" style={{ display: "inline-block" }}>{done ? `✅ ${x.downloaded}` : `⬇ ${x.download}`}</span>
      </button>
    </div>
  );
}