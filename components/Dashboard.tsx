import { countries } from "../lib/data";
import { Invoice } from "../lib/types";
import { formatMoney, getTotal, statusLabel } from "../lib/utils";

type Props = {
  invoices: Invoice[];
  t: any;
  setPage: (page: string) => void;
};

export default function Dashboard({ invoices, t, setPage }: Props) {
  const paidByCurrency: Record<string, number> = {};

  invoices
    .filter((i) => i.status === "Lunas")
    .forEach((i) => {
      paidByCurrency[i.currency] =
        (paidByCurrency[i.currency] || 0) + getTotal(i);
    });

  const unpaid = invoices.filter((i) => i.status !== "Lunas").length;
  const clients = new Set(invoices.map((i) => i.client)).size;
  const recent = invoices.slice(0, 5);

  return (
    <>
      <h1>{t.dashboard}</h1>

      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit,minmax(210px,1fr))",
        gap: 16,
      }}>
        {Object.keys(paidByCurrency).length === 0 ? (
          <div className="card">
            <small>{t.totalPaid}</small>
            <h2>{formatMoney(0, "IDR")}</h2>
          </div>
        ) : (
          Object.entries(paidByCurrency).map(([currency, total]) => (
            <div className="card" key={currency}>
              <small>{t.totalPaid} • {currency}</small>
              <h2>{formatMoney(total, currency)}</h2>
            </div>
          ))
        )}

        <div className="card">
          <small>{t.totalInvoice}</small>
          <h2>{invoices.length}</h2>
        </div>

        <div className="card">
          <small>{t.unpaid}</small>
          <h2>{unpaid}</h2>
        </div>

        <div className="card">
          <small>{t.totalClient}</small>
          <h2>{clients}</h2>
        </div>
      </div>

      <div className="card">
        <h3>{t.supported}</h3>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {countries.map((c) => (
            <span className="chip" key={c.code}>
              <span className="badge">{c.code}</span>
              {c.name} • {c.currency}
            </span>
          ))}
        </div>
      </div>

      <div className="card">
        <h3>{t.recent}</h3>

        {recent.map((inv) => (
          <div
            key={inv.id}
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-start",
              gap: 16,
              padding: "14px 0",
              borderBottom: "1px solid #e5e7eb",
            }}
          >
            <div>
              <b>{inv.id}</b>
              <div>{inv.client} • {inv.country}</div>
            </div>

            <div style={{ textAlign: "right", flexShrink: 0 }}>
              <b>{formatMoney(getTotal(inv), inv.currency)}</b>
              <div style={{ marginTop: 6 }}>
                <span className={inv.status === "Lunas" ? "status-paid" : "status-unpaid"}>
                  {statusLabel(inv.status, t)}
                </span>
              </div>
            </div>
          </div>
        ))}

        <button onClick={() => setPage("buat")} style={{ marginTop: 18 }}>
          {t.create}
        </button>
      </div>
    </>
  );
}