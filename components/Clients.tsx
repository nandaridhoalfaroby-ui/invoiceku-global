import { Invoice } from "../lib/types";
import { formatMoney, getTotal } from "../lib/utils";

type Props = {
  invoices: Invoice[];
  t: any;
  onSelectClient: (name: string) => void;
};

export default function Clients({ invoices, t, onSelectClient }: Props) {
  const clients = Array.from(new Set(invoices.map((i) => i.client)));

  return (
    <>
      <h1>{t.client}</h1>

      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))",
        gap: 16,
        alignItems: "stretch",
      }}>
        {clients.map((name) => {
          const list = invoices.filter((i) => i.client === name);
          const unpaidList = list.filter((i) => i.status !== "Lunas");

          return (
            <div
              className="card"
              key={name}
              style={{ display: "flex", flexDirection: "column" }}
            >
              <span className="badge">{list[0]?.country}</span>

              <h3 style={{ marginTop: 14 }}>{name}</h3>
              <p>{list[0]?.email || "-"}</p>
              <p>{t.totalInvoice}: <b>{list.length}</b></p>
              <p>{t.unpaid}: <b>{unpaidList.length}</b></p>

              {/* FIX kecil: baris outstanding selalu ada, card rata */}
              <p>
                {t.outstanding}:{" "}
                <b>
                  {unpaidList.length === 0
                    ? formatMoney(0, list[0]?.currency || "IDR")
                    : unpaidList
                        .map((inv) =>
                          formatMoney(getTotal(inv) - inv.paid, inv.currency)
                        )
                        .join(" + ")}
                </b>
              </p>

              <button
                onClick={() => onSelectClient(name)}
                style={{ marginTop: "auto" }}
              >
                {t.create}
              </button>
            </div>
          );
        })}
      </div>
    </>
  );
}