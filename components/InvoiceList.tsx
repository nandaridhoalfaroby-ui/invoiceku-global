"use client";

import { useState } from "react";
import { Invoice } from "../lib/types";
import { formatMoney, getTotal, statusLabel } from "../lib/utils";

type Props = {
  invoices: Invoice[];
  setInvoices: (invoices: Invoice[]) => void;
  t: any;
};

export default function InvoiceList({ invoices, setInvoices, t }: Props) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("Semua");

  const filtered = invoices.filter((inv) => {
    const matchSearch =
      inv.client.toLowerCase().includes(search.toLowerCase()) ||
      inv.id.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === "Semua" || inv.status === filter;
    return matchSearch && matchFilter;
  });

  return (
    <>
      <h1>{t.invoice}</h1>

      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 12 }}>
        <label>
          {t.searchLabel}
          <input
            placeholder={t.search}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </label>

        <label>
          {t.statusLabel}
          <select value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="Semua">{t.all}</option>
            <option value="Lunas">{t.paid}</option>
            <option value="Belum Lunas">{t.unpaidStatus}</option>
          </select>
        </label>
      </div>

      {filtered.map((invoice) => (
        <div className="card" key={invoice.id}>
          {/* FIX 4: kiri info, kanan total + badge */}
          <div style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            gap: 24,
          }}>
            <div>
              <h3>{invoice.id} - {invoice.client}</h3>
              <p>{invoice.country} • {invoice.email}</p>
              <p>
                {t.due}: {invoice.due} • {invoice.taxName} • {invoice.payment}
              </p>

              {invoice.items.map((item, i) => (
                <p key={i}>
                  {item.name} x{item.qty} —{" "}
                  {formatMoney(item.qty * item.price, invoice.currency)}
                </p>
              ))}
            </div>

            <div style={{ textAlign: "right", flexShrink: 0 }}>
              <span className={invoice.status === "Lunas" ? "status-paid" : "status-unpaid"}>
                {statusLabel(invoice.status, t)}
              </span>

              <h2 style={{ marginTop: 14 }}>
                {formatMoney(getTotal(invoice), invoice.currency)}
              </h2>

              <p>
                {t.remaining}:{" "}
                <b>
                  {formatMoney(
                    getTotal(invoice) - invoice.paid,
                    invoice.currency
                  )}
                </b>
              </p>
            </div>
          </div>

          <div style={{
            display: "flex",
            gap: 10,
            flexWrap: "wrap",
            marginTop: 16,
          }}>
            <button
              className="success"
              onClick={() =>
                setInvoices(
                  invoices.map((x) =>
                    x.id === invoice.id
                      ? { ...x, status: "Lunas", paid: getTotal(x) }
                      : x
                  )
                )
              }
            >
              {t.paidBtn}
            </button>

            <button
              className="secondary"
              onClick={() =>
                setInvoices(
                  invoices.map((x) =>
                    x.id === invoice.id
                      ? { ...x, status: "Belum Lunas", paid: 0 }
                      : x
                  )
                )
              }
            >
              {t.unpaidBtn}
            </button>

            <button
              className="secondary"
              onClick={() => {
                const amount = Number(prompt("Payment amount:"));
                if (!amount) return;

                setInvoices(
                  invoices.map((x) => {
                    if (x.id !== invoice.id) return x;
                    const paid = x.paid + amount;
                    return {
                      ...x,
                      paid,
                      status: paid >= getTotal(x) ? "Lunas" : "Belum Lunas",
                    };
                  })
                );
              }}
            >
              {t.partial}
            </button>

            <button className="secondary" onClick={() => window.print()}>
              {t.downloadPdf}
            </button>

            <a
              href={`https://wa.me/${invoice.wa.replace(/\D/g, "")}?text=${encodeURIComponent(
                `Hello ${invoice.client}, invoice ${invoice.id} total ${formatMoney(getTotal(invoice), invoice.currency)}, due ${invoice.due}. Payment via ${invoice.payment}. Thank you!`
              )}`}
              target="_blank"
            >
              <button className="whatsapp">WhatsApp</button>
            </a>

            <a href={`mailto:${invoice.email}?subject=Invoice ${invoice.id}`}>
              <button className="secondary">Email</button>
            </a>

            <button
              className="danger"
              onClick={() =>
                setInvoices(invoices.filter((x) => x.id !== invoice.id))
              }
            >
              {t.delete}
            </button>
          </div>
        </div>
      ))}
    </>
  );
}