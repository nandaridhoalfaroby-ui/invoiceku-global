"use client";

/* eslint-disable @typescript-eslint/no-explicit-any */

const totalOf = (inv: any) => inv.total ?? inv.totalAmount ?? inv.amount ?? 0;
const paidOf = (inv: any) => inv.paidAmount ?? inv.amountPaid ?? 0;
const statusOf = (inv: any) =>
  totalOf(inv) > 0 && paidOf(inv) >= totalOf(inv)
    ? "paid"
    : paidOf(inv) > 0
      ? "partial"
      : "unpaid";

function money(currency: string, n: number) {
  try {
    return new Intl.NumberFormat(currency === "IDR" ? "id-ID" : "en-US", {
      style: "currency", currency,
      minimumFractionDigits: currency === "IDR" || currency === "JPY" ? 0 : 2,
      maximumFractionDigits: currency === "IDR" || currency === "JPY" ? 0 : 2,
    }).format(n);
  } catch { return `${currency} ${n.toLocaleString("en-US")}`; }
}

export default function Report({ invoices, t }: any) {
  const byCurrency = new Map<string, { billed: number; paid: number }>();
  for (const inv of invoices) {
    const cur = inv.currency || "IDR";
    if (!byCurrency.has(cur)) byCurrency.set(cur, { billed: 0, paid: 0 });
    const row = byCurrency.get(cur)!;
    row.billed += totalOf(inv);
    row.paid += paidOf(inv);
  }

  const paidCount = invoices.filter((i: any) => statusOf(i) === "paid").length;
  const partialCount = invoices.filter((i: any) => statusOf(i) === "partial").length;
  const unpaidCount = invoices.filter((i: any) => statusOf(i) === "unpaid").length;

  const downloadCsv = () => {
    const rows: any[][] = [
      ["Invoice", "Client", "Country", "Currency", "Total", "Paid", "Remaining", "Status", "Due"],
      ...invoices.map((inv: any) => [
        inv.number || inv.id,
        inv.clientName,
        inv.country,
        inv.currency,
        totalOf(inv),
        paidOf(inv),
        Math.max(totalOf(inv) - paidOf(inv), 0),
        statusOf(inv),
        inv.dueDate,
      ]),
    ];
    const csv = rows
      .map((r: any[]) => r.map((c: any) => `"${String(c ?? "").replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "invoiceku-report.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const stats: [string, number, string][] = [
    ["Total Invoices", invoices.length, "All currencies combined"],
    ["Paid", paidCount, "Fully settled"],
    ["Partial", partialCount, "Partly paid, still open"],
    ["Unpaid", unpaidCount, "No payment yet"],
  ];

  return (
    <div style={{ display: "grid", gap: 16 }}>
      <h2 style={{ margin: 0, fontSize: 28, fontWeight: 900, color: "#fff" }}>
        {t?.reports || "Reports"}
      </h2>

      <div
        style={{
          background: "#18181b",
          border: "2px solid #27272a",
          borderRadius: 24,
          padding: 24,
          boxShadow: "0 20px 40px rgba(0,0,0,.35)",
        }}
      >
        <h3 style={{ margin: "0 0 18px", fontSize: 18, fontWeight: 900, color: "#fff" }}>
          Total Billed by Currency
        </h3>
        <div style={{ display: "grid", gap: 20 }}>
          {Array.from(byCurrency.entries()).map(([currency, row]) => {
            const pct = row.billed > 0 ? Math.round((row.paid / row.billed) * 100) : 0;
            return (
              <div key={currency}>
                <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 900, color: "#fff" }}>
                  <span>{currency}</span>
                  <span>{money(currency, row.billed)}</span>
                </div>
                <div style={{ marginTop: 8, height: 14, borderRadius: 999, background: "#e4e4e7", overflow: "hidden" }}>
                  <div style={{ width: `${pct}%`, height: "100%", background: "#10b981", borderRadius: 999 }} />
                </div>
                <p style={{ margin: "8px 0 0", fontSize: 13, fontWeight: 700, color: "#d4d4d8" }}>
                  Paid Revenue: {money(currency, row.paid)} • Unpaid Amount:{" "}
                  {money(currency, row.billed - row.paid)} • {pct}%
                </p>
              </div>
            );
          })}
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", gap: 16 }}>
        {stats.map(([labelText, value, note]) => (
          <div
            key={labelText}
            style={{
              background: "#18181b",
              border: "2px solid #27272a",
              borderRadius: 24,
              padding: 18,
              boxShadow: "0 20px 40px rgba(0,0,0,.35)",
            }}
          >
            <p style={{ margin: 0, fontSize: 12, fontWeight: 900, letterSpacing: 1, textTransform: "uppercase", color: "#a1a1aa" }}>
              {labelText}
            </p>
            <p style={{ margin: "6px 0 0", fontSize: 32, fontWeight: 900, color: labelText === "Partial" ? "#FFC837" : "#fff" }}>
              {value}
            </p>
            <p style={{ margin: "4px 0 0", fontSize: 12, fontWeight: 700, color: "#71717a" }}>{note}</p>
          </div>
        ))}
      </div>

      <button
        onClick={downloadCsv}
        style={{
          width: "100%",
          padding: "14px 20px",
          borderRadius: 999,
          fontWeight: 900,
          cursor: "pointer",
          background: "#FFC837",
          color: "#18181b",
          border: "2px solid #FFC837",
        }}
      >
        Download CSV / Excel
      </button>
    </div>
  );
}