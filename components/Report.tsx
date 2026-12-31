"use client";
import { totalOf, paidOf, remainingOf, statusOf, clientOf, numberOf, dueOf, currencyOf, money } from "../lib/invoice";
import { ui, UiLang } from "../lib/i18n";

/* eslint-disable @typescript-eslint/no-explicit-any */
const extra = {
  id: { billedByCurrency: "Total Tagihan per Mata Uang", paidRevenue: "Terbayar", unpaidAmount: "Belum Terbayar", totalInvoices: "TOTAL INVOICE", paid: "LUNAS", partial: "SEBAGIAN", unpaid: "BELUM LUNAS", allCombined: "Semua mata uang digabung", fullySettled: "Sudah lunas penuh", partlyPaid: "Terbayar sebagian, masih terbuka", noPayment: "Belum ada pembayaran", download: "Unduh CSV / Excel", subtitle: "Pantau uang masuk, yang nyangkut, dan performa tiap mata uang.", collected: "invoice lunas", empty: "Belum ada data laporan", emptyDesc: "Buat invoice pertamamu, laporan otomatis muncul di sini.", of: "dari", csv: ["Invoice", "Klien", "Negara", "Mata Uang", "Total", "Terbayar", "Sisa", "Status", "Jatuh Tempo"], status: { paid: "Lunas", partial: "Sebagian", unpaid: "Belum Lunas" } },
  en: { billedByCurrency: "Total Billed by Currency", paidRevenue: "Paid", unpaidAmount: "Unpaid", totalInvoices: "TOTAL INVOICES", paid: "PAID", partial: "PARTIAL", unpaid: "UNPAID", allCombined: "All currencies combined", fullySettled: "Fully settled", partlyPaid: "Partly paid, still open", noPayment: "No payment yet", download: "Download CSV / Excel", subtitle: "Track money in, money stuck, and performance per currency.", collected: "invoices paid", empty: "No report data yet", emptyDesc: "Create your first invoice and reports will appear here.", of: "of", csv: ["Invoice", "Client", "Country", "Currency", "Total", "Paid", "Remaining", "Status", "Due"], status: { paid: "Paid", partial: "Partial", unpaid: "Unpaid" } },
} as const;
const CUR_COLORS: Record<string, string> = { IDR: "#fbbf24", USD: "#34d399", JPY: "#fb7185", SGD: "#38bdf8", MYR: "#a78bfa", GBP: "#f472b6", AUD: "#2dd4bf" };
const CUR_FLAG: Record<string, string> = { IDR: "🇮🇩", USD: "🇺🇸", JPY: "🇯🇵", SGD: "🇸🇬", MYR: "🇲🇾", GBP: "🇬🇧", AUD: "🇦🇺" };

export default function Report({ invoices, lang }: any) {
  const t = ui[(lang as UiLang) || "en"] || ui.en;
  const x = extra[(lang as UiLang) || "en"] || extra.en;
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

  const downloadCsv = () => {
    const rows: any[][] = [
      x.csv,
      ...invoices.map((inv: any) => [numberOf(inv), clientOf(inv), inv.country, currencyOf(inv), totalOf(inv), paidOf(inv), remainingOf(inv), (x.status as any)[statusOf(inv)] || statusOf(inv), dueOf(inv)]),
    ];
    const csv = rows.map((r: any[]) => r.map((c: any) => `"${String(c ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url; a.download = "invoiceku-report.csv"; a.click();
    URL.revokeObjectURL(url);
  };

  const stats: [string, number, string, string, string][] = [
    [x.totalInvoices, invoices.length, x.allCombined, "#38bdf8", "🧾"],
    [x.paid, paidCount, x.fullySettled, "#34d399", "✅"],
    [x.partial, partialCount, x.partlyPaid, "#fbbf24", "🌓"],
    [x.unpaid, unpaidCount, x.noPayment, "#fb7185", "⏳"],
  ];

  return (
    <div style={{ display: "grid", gap: 18, position: "relative" }}>
      <div style={{ position: "absolute", top: -80, right: -40, width: 480, height: 340, borderRadius: "50%", background: "radial-gradient(circle, rgba(52,211,153,.20), transparent 70%)", pointerEvents: "none" }} />
      <div style={{ position: "absolute", top: 220, left: -80, width: 380, height: 300, borderRadius: "50%", background: "radial-gradient(circle, rgba(56,189,248,.13), transparent 70%)", pointerEvents: "none" }} />

      {/* HERO */}
      <div style={{ position: "relative", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 20, flexWrap: "wrap", borderRadius: 28, padding: "26px 28px", overflow: "hidden", background: "linear-gradient(120deg, rgba(52,211,153,.22), rgba(56,189,248,.12) 55%, #101018)", border: "1px solid rgba(52,211,153,.45)", boxShadow: "0 24px 50px rgba(0,0,0,.45)" }}>
        <div>
          <span style={{ fontSize: 11, fontWeight: 950, letterSpacing: 2.5, color: "#34d399" }}>INVOICEKU • ANALYTICS</span>
          <h2 style={{ margin: "6px 0 0", fontSize: 40, fontWeight: 950, letterSpacing: -1.2, color: "#fff", lineHeight: 1 }}>📊 {t.reports}</h2>
          <p style={{ margin: "10px 0 0", fontSize: 14, fontWeight: 650, color: "#c9c9d6", maxWidth: 460, lineHeight: 1.55 }}>{x.subtitle}</p>
        </div>
        <div style={{ width: 132, height: 132, borderRadius: "50%", flexShrink: 0, display: "grid", placeItems: "center", background: `conic-gradient(#34d399 ${paidPct * 3.6}deg, #23232e 0deg)`, boxShadow: "0 0 40px rgba(52,211,153,.35)" }}>
          <div style={{ width: 104, height: 104, borderRadius: "50%", background: "#0d0d13", display: "grid", placeItems: "center", textAlign: "center" }}>
            <div>
              <p style={{ margin: 0, fontSize: 28, fontWeight: 950, color: "#34d399", lineHeight: 1 }}>{paidPct}%</p>
              <p style={{ margin: "4px 0 0", fontSize: 10.5, fontWeight: 800, color: "#9a9aa8", lineHeight: 1.3 }}>{paidCount} {x.of} {invoices.length}<br />{x.collected}</p>
            </div>
          </div>
        </div>
      </div>

      {/* STATS */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(190px,1fr))", gap: 16, position: "relative" }}>
        {stats.map(([labelText, value, note, color, icon]) => (
          <div key={labelText} style={{ background: `linear-gradient(155deg, ${color}26, #101018 58%)`, border: `1px solid ${color}55`, borderRadius: 26, padding: 20, boxShadow: `0 20px 40px rgba(0,0,0,.4), inset 0 1px 0 ${color}33`, position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", top: -34, right: -20, fontSize: 84, opacity: .10 }}>{icon}</div>
            <span style={{ width: 42, height: 42, borderRadius: 14, display: "grid", placeItems: "center", fontSize: 19, background: `linear-gradient(135deg, ${color}, ${color}88)`, boxShadow: `0 10px 22px ${color}55`, position: "relative" }}>{icon}</span>
            <p style={{ margin: "14px 0 0", fontSize: 11.5, fontWeight: 950, letterSpacing: 1.2, color: "#d6d6e0", position: "relative" }}>{labelText}</p>
            <p style={{ margin: "4px 0 0", fontSize: 44, fontWeight: 950, color, lineHeight: 1, position: "relative" }}>{value}</p>
            <p style={{ margin: "7px 0 0", fontSize: 12, fontWeight: 700, color: "#9a9aa8", position: "relative" }}>{note}</p>
          </div>
        ))}
      </div>

      {/* PER CURRENCY */}
      <div style={{ position: "relative" }}>
        <h3 style={{ margin: "4px 0 14px", fontSize: 20, fontWeight: 950, color: "#fff" }}>🌍 {x.billedByCurrency}</h3>
        {byCurrency.size === 0 ? (
          <div style={{ textAlign: "center", padding: "48px 24px", borderRadius: 26, border: "1.5px dashed rgba(52,211,153,.45)", background: "linear-gradient(155deg, rgba(52,211,153,.10), #101018)" }}>
            <p style={{ margin: 0, fontSize: 52 }}>📭</p>
            <p style={{ margin: "12px 0 0", fontSize: 18, fontWeight: 950, color: "#fff" }}>{x.empty}</p>
            <p style={{ margin: "6px 0 0", fontSize: 13.5, fontWeight: 650, color: "#9a9aa8" }}>{x.emptyDesc}</p>
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(300px,1fr))", gap: 16 }}>
            {Array.from(byCurrency.entries()).map(([currency, row]) => {
              const pct = row.billed > 0 ? Math.round((row.paid / row.billed) * 100) : 0;
              const color = CUR_COLORS[currency] || "#FFC837";
              return (
                <div key={currency} style={{ borderRadius: 26, padding: 22, background: `linear-gradient(155deg, ${color}20, #101018 58%)`, border: `1px solid ${color}55`, boxShadow: "0 22px 44px rgba(0,0,0,.42)", position: "relative", overflow: "hidden" }}>
                  <div style={{ position: "absolute", top: -40, right: -30, width: 130, height: 130, borderRadius: "50%", background: `radial-gradient(circle, ${color}45, transparent 70%)` }} />
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", position: "relative" }}>
                    <span style={{ display: "flex", alignItems: "center", gap: 8, background: color + "26", color, border: `1px solid ${color}66`, borderRadius: 999, padding: "5px 13px", fontSize: 13, fontWeight: 950, letterSpacing: 1.5 }}>{CUR_FLAG[currency] || "💱"} {currency}</span>
                    <span style={{ fontSize: 12, fontWeight: 900, color: "#9a9aa8" }}>{row.count} invoice</span>
                  </div>
                  <p style={{ margin: "16px 0 0", fontSize: 27, fontWeight: 950, color: "#fff", letterSpacing: -0.5, position: "relative" }}>{money(currency, row.billed)}</p>
                  <div style={{ marginTop: 14, height: 18, borderRadius: 999, background: "#1c1c26", overflow: "hidden", border: "1px solid #2a2a38", position: "relative" }}>
                    <div style={{ width: `${pct}%`, height: "100%", borderRadius: 999, background: `repeating-linear-gradient(45deg, ${color} 0 12px, ${color}bb 12px 24px)`, boxShadow: `0 0 20px ${color}77`, transition: "width .8s ease" }} />
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", marginTop: 12, position: "relative" }}>
                    <span style={{ fontSize: 12.5, fontWeight: 800, color: "#9a9aa8" }}>{x.paidRevenue}<br /><b style={{ color: "#34d399", fontSize: 14 }}>{money(currency, row.paid)}</b></span>
                    <span style={{ fontSize: 20, fontWeight: 950, color }}>{pct}%</span>
                    <span style={{ fontSize: 12.5, fontWeight: 800, color: "#9a9aa8", textAlign: "right" }}>{x.unpaidAmount}<br /><b style={{ color: "#fb7185", fontSize: 14 }}>{money(currency, row.billed - row.paid)}</b></span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <button onClick={downloadCsv} disabled={!invoices.length}
        style={{ justifySelf: "end", padding: "15px 30px", borderRadius: 999, fontWeight: 950, fontSize: 15, cursor: invoices.length ? "pointer" : "not-allowed", opacity: invoices.length ? 1 : .45, background: "linear-gradient(135deg,#34d399,#059669 60%,#0ea5e9)", color: "#04150f", border: "none", boxShadow: "0 16px 34px rgba(52,211,153,.35)", position: "relative" }}>
        ⬇ {x.download}
      </button>
    </div>
  );
}