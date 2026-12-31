"use client";

/* eslint-disable @typescript-eslint/no-explicit-any */

const totalOf = (inv: any) => inv.total ?? inv.totalAmount ?? inv.amount ?? 0;
const paidOf = (inv: any) => inv.paidAmount ?? inv.amountPaid ?? 0;

function money(currency: string, n: number) {
  try {
    return new Intl.NumberFormat(currency === "IDR" ? "id-ID" : "en-US", {
      style: "currency", currency,
      minimumFractionDigits: currency === "IDR" || currency === "JPY" ? 0 : 2,
      maximumFractionDigits: currency === "IDR" || currency === "JPY" ? 0 : 2,
    }).format(n);
  } catch { return `${currency} ${n.toLocaleString("en-US")}`; }
}

export default function Clients({ invoices, t, onSelectClient }: any) {
  const map = new Map<string, any>();
  for (const inv of invoices) {
    const key = inv.clientName || "Client";
    if (!map.has(key)) {
      map.set(key, {
        name: key,
        country: inv.country,
        email: inv.email,
        currency: inv.currency,
        count: 0,
        unpaid: 0,
        outstanding: 0,
      });
    }
    const c = map.get(key);
    c.count += 1;
    if (paidOf(inv) < totalOf(inv)) c.unpaid += 1;
    c.outstanding += Math.max(totalOf(inv) - paidOf(inv), 0);
  }
  const clients = Array.from(map.values());

  return (
    <div style={{ display: "grid", gap: 16 }}>
      <h2 style={{ margin: 0, fontSize: 28, fontWeight: 900, color: "#fff" }}>
        {t?.clients || "Clients"}
      </h2>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))", gap: 16 }}>
        {clients.map((c: any) => (
          <div
            key={c.name}
            style={{
              background: "#18181b",
              border: "2px solid #27272a",
              borderRadius: 24,
              padding: 20,
              boxShadow: "0 20px 40px rgba(0,0,0,.35)",
              display: "grid",
              gap: 8,
              alignContent: "start",
            }}
          >
            <span
              style={{
                display: "inline-block",
                justifySelf: "start",
                width: "auto",
                background: "rgba(255,200,55,.15)",
                color: "#FFC837",
                borderRadius: 999,
                padding: "4px 12px",
                fontSize: 11,
                fontWeight: 900,
              }}
            >
              {c.country}
            </span>
            <p style={{ margin: 0, fontSize: 17, fontWeight: 900, color: "#fff" }}>{c.name}</p>
            <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: "#a1a1aa" }}>{c.email}</p>
            <div style={{ display: "flex", gap: 16, fontSize: 13, fontWeight: 700, color: "#d4d4d8" }}>
              <span>Total Invoices: <b style={{ color: "#fff" }}>{c.count}</b></span>
              <span>Unpaid: <b style={{ color: "#fff" }}>{c.unpaid}</b></span>
            </div>
            <p style={{ margin: 0, fontSize: 14, fontWeight: 800, color: "#fff" }}>
              Outstanding: <span style={{ color: "#FFC837" }}>{money(c.currency, c.outstanding)}</span>
            </p>
            <button
              onClick={() => onSelectClient(c.name)}
              style={{
                marginTop: 6,
                width: "100%",
                padding: "12px 20px",
                borderRadius: 999,
                fontWeight: 900,
                cursor: "pointer",
                background: "#FFC837",
                color: "#18181b",
                border: "2px solid #FFC837",
              }}
            >
              Create Invoice
            </button>
          </div>
        ))}
      </div>

      {clients.length === 0 && (
        <p style={{ textAlign: "center", fontWeight: 700, color: "#71717a", padding: 32 }}>
          No clients yet.
        </p>
      )}
    </div>
  );
}