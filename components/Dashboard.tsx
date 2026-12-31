"use client";

/* eslint-disable @typescript-eslint/no-explicit-any */
type Inv = any;

function totalOf(inv: Inv): number {
  if (typeof inv.total === "number") return inv.total;
  if (typeof inv.totalAmount === "number") return inv.totalAmount;
  if (typeof inv.grandTotal === "number") return inv.grandTotal;
  if (typeof inv.amount === "number") return inv.amount;
  const itemsTotal = Array.isArray(inv.items)
    ? inv.items.reduce(
        (s: number, it: any) =>
          s + (it.qty ?? it.quantity ?? 1) * (it.price ?? it.unitPrice ?? it.harga ?? 0),
        0
      )
    : 0;
  const subtotal = typeof inv.subtotal === "number" ? inv.subtotal : itemsTotal;
  const tax =
    typeof inv.taxAmount === "number"
      ? inv.taxAmount
      : typeof inv.tax === "number"
        ? inv.tax
        : subtotal * ((inv.taxRate ?? 0) / 100);
  return subtotal + tax;
}

function paidOf(inv: Inv): number {
  if (typeof inv.paidAmount === "number") return inv.paidAmount;
  if (typeof inv.amountPaid === "number") return inv.amountPaid;
  if (typeof inv.paid === "number") return inv.paid;
  if (Array.isArray(inv.payments))
    return inv.payments.reduce((s: number, p: any) => s + (p.amount ?? 0), 0);
  return inv.status === "paid" ? totalOf(inv) : 0;
}

const currencyOf = (inv: Inv): string => inv.currency || inv.currencyCode || "IDR";
const clientOf = (inv: Inv): string =>
  inv.clientName || inv.client?.name || inv.client || "Client";
const numberOf = (inv: Inv): string => inv.number || inv.invoiceNumber || inv.id || "";

function formatMoney(currency: string, amount: number): string {
  try {
    return new Intl.NumberFormat(currency === "IDR" ? "id-ID" : "en-US", {
      style: "currency",
      currency,
      minimumFractionDigits: currency === "IDR" || currency === "JPY" ? 0 : 2,
      maximumFractionDigits: currency === "IDR" || currency === "JPY" ? 0 : 2,
    }).format(amount);
  } catch {
    return `${currency} ${amount.toLocaleString("en-US")}`;
  }
}

function groupByCurrency(invoices: Inv[], pick: (inv: Inv) => number): [string, number][] {
  const totals: Record<string, number> = {};
  for (const inv of invoices) {
    const value = pick(inv);
    if (value > 0) totals[currencyOf(inv)] = (totals[currencyOf(inv)] || 0) + value;
  }
  return Object.entries(totals).sort((a, b) => b[1] - a[1]);
}

function MoneyLines({ rows, emptyText }: { rows: [string, number][]; emptyText: string }) {
  if (rows.length === 0)
    return <p style={{ margin: "8px 0 0", fontSize: 24, fontWeight: 900, color: "#71717a" }}>{emptyText}</p>;
  return (
    <div style={{ marginTop: 8, display: "grid", gap: 4 }}>
      {rows.map(([currency, amount], i) => (
        <div key={currency} style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 12 }}>
          <span style={{ background: "rgba(255,200,55,.15)", color: "#FFC837", borderRadius: 6, padding: "2px 6px", fontSize: 10, fontWeight: 900, letterSpacing: 2 }}>
            {currency}
          </span>
          <span style={{ fontSize: i === 0 ? 24 : 18, fontWeight: 900, color: "#fff" }}>
            {formatMoney(currency, amount)}
          </span>
        </div>
      ))}
    </div>
  );
}

const card: React.CSSProperties = {
  background: "#18181b",
  border: "2px solid #27272a",
  borderRadius: 24,
  padding: 20,
  boxShadow: "0 20px 40px rgba(0,0,0,.35)",
};
const label: React.CSSProperties = {
  margin: 0, fontSize: 11, fontWeight: 900, letterSpacing: 2, color: "#a1a1aa",
};
const note: React.CSSProperties = {
  margin: "12px 0 0", fontSize: 12, fontWeight: 700, color: "#71717a",
};

export default function Dashboard({
  invoices,
  t,
  setPage,
}: {
  invoices: Inv[];
  t?: any;
  setPage?: (page: string) => void;
}) {
  const paidRows = groupByCurrency(invoices, paidOf);
  const invoicedRows = groupByCurrency(invoices, totalOf);
  const outstandingRows = groupByCurrency(invoices, (inv) =>
    Math.max(totalOf(inv) - paidOf(inv), 0)
  );

  const paidCount = invoices.filter((i) => paidOf(i) >= totalOf(i) && totalOf(i) > 0).length;
  const partialCount = invoices.filter((i) => paidOf(i) > 0 && paidOf(i) < totalOf(i)).length;
  const unpaidCount = invoices.filter((i) => paidOf(i) === 0).length;
  const recent = [...invoices].slice(-5).reverse();

  return (
    <div style={{ display: "grid", gap: 20 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 16, flexWrap: "wrap" }}>
        <div>
          <p style={{ margin: 0, fontSize: 11, fontWeight: 900, letterSpacing: 4, color: "#FFC837" }}>
            INVOICEKU GLOBAL
          </p>
          <h1 style={{ margin: "4px 0 0", fontSize: 30, fontWeight: 900, color: "#fff" }}>
            {t?.dashboard || "Dashboard"}
          </h1>
          <p style={{ margin: "4px 0 0", fontSize: 14, fontWeight: 600, color: "#a1a1aa" }}>
            {invoices.length} invoices • {paidCount} paid • {partialCount} partial • {unpaidCount} unpaid
          </p>
        </div>
        {setPage && (
          <button
            onClick={() => setPage("buat")}
            style={{ background: "#FFC837", color: "#18181b", border: "none", borderRadius: 999, padding: "12px 20px", fontWeight: 900, cursor: "pointer" }}
          >
            + {t?.create || "Create Invoice"}
          </button>
        )}
      </div>

      <div style={{ display: "grid", gap: 16, gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))" }}>
        <div style={{ ...card, border: "2px solid rgba(255,200,55,.4)" }}>
          <p style={label}>💰 {(t?.totalPaid || "Total Paid").toUpperCase()}</p>
          <MoneyLines rows={paidRows} emptyText="No payments yet" />
          <p style={note}>Grouped by currency, nothing mixed.</p>
        </div>
        <div style={card}>
          <p style={label}>🧾 {(t?.totalInvoice || "Total Invoiced").toUpperCase()}</p>
          <MoneyLines rows={invoicedRows} emptyText="No invoices yet" />
          <p style={note}>All invoices ever created.</p>
        </div>
        <div style={card}>
          <p style={label}>⏳ {(t?.unpaid || "Outstanding").toUpperCase()}</p>
          <MoneyLines rows={outstandingRows} emptyText="All settled 🎉" />
          <p style={note}>Still waiting to be paid.</p>
        </div>
      </div>

      <div style={card}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h2 style={{ margin: 0, fontWeight: 900, color: "#fff" }}>Recent Invoices</h2>
          <span style={{ background: "#FFC837", color: "#18181b", borderRadius: 999, padding: "4px 12px", fontSize: 11, fontWeight: 900 }}>
            {invoices.length} total
          </span>
        </div>
        <div style={{ marginTop: 16, display: "grid", gap: 8 }}>
          {recent.map((inv, idx) => {
            const total = totalOf(inv);
            const paid = paidOf(inv);
            const currency = currencyOf(inv);
            const status = paid >= total && total > 0 ? "PAID" : paid > 0 ? "PARTIAL" : "UNPAID";
            return (
              <div key={inv.id ?? idx} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap", background: "#09090b", borderRadius: 16, padding: "12px 16px" }}>
                <div>
                  <p style={{ margin: 0, fontSize: 14, fontWeight: 900, color: "#fff" }}>{clientOf(inv)}</p>
                  <p style={{ margin: "2px 0 0", fontSize: 12, fontWeight: 700, color: "#71717a" }}>
                    {numberOf(inv)} • {currency}
                    {paid > 0 && paid < total ? ` • paid ${formatMoney(currency, paid)}` : ""}
                  </p>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <span style={{ fontWeight: 900, color: "#fff" }}>{formatMoney(currency, total)}</span>
                  <span style={{
                    borderRadius: 999, padding: "4px 10px", fontSize: 10, fontWeight: 900,
                    background: status === "PAID" ? "#34d399" : status === "PARTIAL" ? "#FFC837" : "#27272a",
                    color: status === "UNPAID" ? "#d4d4d8" : "#18181b",
                  }}>
                    {status}
                  </span>
                </div>
              </div>
            );
          })}
          {recent.length === 0 && (
            <p style={{ padding: "24px 0", textAlign: "center", fontSize: 14, fontWeight: 700, color: "#71717a" }}>
              No invoices yet. Create your first one.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}