import { Invoice } from "../lib/types";
import { formatMoney, getTotal } from "../lib/utils";

type Props = {
  invoices: Invoice[];
  t: any;
};

export default function Report({ invoices, t }: Props) {
  const currencies = Array.from(new Set(invoices.map((i) => i.currency)));

  const byStatus: Record<string, number> = {};
  invoices.forEach((i) => {
    byStatus[i.status] = (byStatus[i.status] || 0) + 1;
  });

  function downloadCSV() {
    const csv =
      "ID,Client,Country,Currency,Total,Paid,Remaining,Status,Payment\n" +
      invoices
        .map((i) =>
          `${i.id},${i.client},${i.country},${i.currency},${getTotal(i)},${i.paid},${getTotal(i) - i.paid},${i.status},${i.payment}`
        )
        .join("\n");

    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "invoiceku-report.csv";
    a.click();
  }

  return (
    <>
      <h1>{t.report}</h1>

      <div className="card">
        <h3>{t.totalBilled}</h3>

        {currencies.map((currency) => {
          const list = invoices.filter((i) => i.currency === currency);

          const billed = list.reduce((s, i) => s + getTotal(i), 0);

          // FIX: hitung SEMUA pembayaran, termasuk DP / partial payment
          const paidRevenue = list.reduce(
            (s, i) => s + Math.min(i.paid, getTotal(i)),
            0
          );

          const unpaidAmount = billed - paidRevenue;

          const paidPercent =
            billed === 0 ? 0 : (paidRevenue / billed) * 100;

          return (
            <div key={currency} style={{ marginBottom: 24 }}>
              <div style={{
                display: "flex",
                justifyContent: "space-between",
                gap: 16,
              }}>
                <b>{currency}</b>
                <span>{formatMoney(billed, currency)}</span>
              </div>

              {/* 1 bar = progres pembayaran mata uang ini saja */}
              {/* hijau = sudah dibayar, abu = sisa */}
              <div style={{
                height: 16,
                borderRadius: 999,
                background: "#e5e7eb",
                overflow: "hidden",
                marginTop: 8,
              }}>
                <div style={{
                  width: `${paidPercent}%`,
                  height: "100%",
                  borderRadius: 999,
                  background: "linear-gradient(90deg,#34d399,#059669)",
                  transition: "width .4s ease",
                }} />
              </div>

              <p style={{ marginTop: 8 }}>
                {t.paidRevenue}:{" "}
                <b>{formatMoney(paidRevenue, currency)}</b>
                {" • "}
                {t.unpaidAmount}:{" "}
                <b>{formatMoney(unpaidAmount, currency)}</b>
                {" • "}
                <b>{paidPercent.toFixed(0)}%</b>
              </p>
            </div>
          );
        })}
      </div>

      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))",
        gap: 16,
      }}>
        <div className="card">
          <small>{t.totalInvoice}</small>
          <h2>{invoices.length}</h2>
        </div>

        <div className="card">
          <small>{t.paid}</small>
          <h2>{byStatus["Lunas"] || 0}</h2>
        </div>

        <div className="card">
          <small>{t.unpaidStatus}</small>
          <h2>{byStatus["Belum Lunas"] || 0}</h2>
        </div>
      </div>

      <button onClick={downloadCSV}>{t.downloadCsv}</button>
    </>
  );
}