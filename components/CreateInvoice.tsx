"use client";

import { useEffect, useState } from "react";
import { countries, payments } from "../lib/data";
import { detectUserCountry } from "../lib/detectCountry";
import { Invoice, Item } from "../lib/types";
import { formatMoney } from "../lib/utils";

type Props = {
  t: any;
  onCreate: (invoice: Invoice) => void;
  defaultClient?: string;
};

export default function CreateInvoice({ t, onCreate, defaultClient }: Props) {
  const [client, setClient] = useState(defaultClient || "");
  const [wa, setWa] = useState("");
  const [email, setEmail] = useState("");
  const [country, setCountry] = useState(countries[0]);
  const [detected, setDetected] = useState("");
  const [detecting, setDetecting] = useState(true);
  const [payment, setPayment] = useState(payments[0]);
  const [discount, setDiscount] = useState(0);
  const [shipping, setShipping] = useState(0);
  const [items, setItems] = useState<Item[]>([
    { name: "Freelance Service", qty: 1, price: 1000000 },
  ]);

  useEffect(() => {
    detectUserCountry().then((result) => {
      setCountry(result.country);
      setDetected(
        result.countryName
          ? `${result.country.name} (${result.countryName})`
          : result.country.name
      );
      setDetecting(false);
    });
  }, []);

  const subtotal = items.reduce((s, i) => s + i.qty * i.price, 0);
  const total =
    (subtotal - discount) * (1 + country.taxRate / 100) + shipping;

  function handleCreate() {
    onCreate({
      id: `INV-2026-${Date.now().toString().slice(-3)}`,
      client: client || "New Client",
      country: country.name,
      wa,
      email,
      currency: country.currency,
      taxRate: country.taxRate,
      taxName: country.taxName,
      status: "Belum Lunas",
      due: new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10),
      items,
      paid: 0,
      discount,
      shipping,
      payment,
    });
  }

  return (
    <div className="card">
      <h2>{t.createTitle}</h2>

      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit,minmax(210px,1fr))",
        gap: 16,
      }}>
        <label>
          {t.clientNameLabel}
          <input
            placeholder={t.clientName}
            value={client}
            onChange={(e) => setClient(e.target.value)}
          />
        </label>

        <label>
          WhatsApp
          <input
            placeholder="+62 / +1 / +44..."
            value={wa}
            onChange={(e) => setWa(e.target.value)}
          />
        </label>

        <label>
          Email
          <input
            placeholder="client@company.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>

        <label>
          {t.countryLabel}
          <select
            value={countries.findIndex((c) => c.code === country.code)}
            onChange={(e) => setCountry(countries[Number(e.target.value)])}
          >
            {countries.map((c, i) => (
              <option key={c.code} value={i}>
                {c.code} - {c.name} - {c.currency} - {c.taxName}
              </option>
            ))}
          </select>
        </label>

        <label>
          {t.paymentLabel}
          <select value={payment} onChange={(e) => setPayment(e.target.value)}>
            {payments.map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
        </label>

        <label>
          {t.discount} ({country.currency})
          <input
            inputMode="numeric"
            value={discount.toLocaleString("en-US")}
            onChange={(e) =>
              setDiscount(Number(e.target.value.replace(/\D/g, "")) || 0)
            }
          />
        </label>

        <label>
          {t.shipping} ({country.currency})
          <input
            inputMode="numeric"
            value={shipping.toLocaleString("en-US")}
            onChange={(e) =>
              setShipping(Number(e.target.value.replace(/\D/g, "")) || 0)
            }
          />
        </label>
      </div>

      <p style={{ marginTop: 18 }}>
        {detecting ? t.detecting : `${t.detected}: ${detected}`}
        <br />
        {t.currency}: <b>{country.currency}</b> • {t.tax}:{" "}
        <b>{country.taxName}</b>
      </p>

      <h3 style={{ marginTop: 24 }}>{t.items}</h3>

      {items.map((item, index) => (
        <div
          key={index}
          style={{
            display: "grid",
            gridTemplateColumns: "2fr 1fr 1fr auto",
            gap: 12,
            marginTop: 12,
            alignItems: "end",
          }}
        >
          <label>
            {t.itemName}
            <input
              value={item.name}
              onChange={(e) => {
                const copy = [...items];
                copy[index].name = e.target.value;
                setItems(copy);
              }}
            />
          </label>

          <label>
            Qty
            <input
              type="number"
              value={item.qty}
              onChange={(e) => {
                const copy = [...items];
                copy[index].qty = Number(e.target.value);
                setItems(copy);
              }}
            />
          </label>

          <label>
            {t.price} ({country.currency})
            <input
              inputMode="numeric"
              value={item.price.toLocaleString("en-US")}
              onChange={(e) => {
                const copy = [...items];
                copy[index].price =
                  Number(e.target.value.replace(/\D/g, "")) || 0;
                setItems(copy);
              }}
            />
          </label>

          <button
            className="danger"
            onClick={() => setItems(items.filter((_, i) => i !== index))}
          >
            {t.delete}
          </button>
        </div>
      ))}

      <div style={{
        marginTop: 28,
        padding: 24,
        borderRadius: 20,
        background: "#fff",
        border: "2px dashed #f5c542",
      }}>
        <div style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          gap: 16,
        }}>
          <div>
            <h2>INVOICE</h2>
            <p><b>{client || t.clientNameLabel}</b></p>
            <p>{country.name} • {email || "client@email.com"}</p>
          </div>
          <span className="badge">{country.code} • {country.currency}</span>
        </div>

        {items.map((item, i) => (
          <div
            key={i}
            style={{
              display: "flex",
              justifyContent: "space-between",
              padding: "10px 0",
              borderBottom: "1px solid #e5e7eb",
            }}
          >
            <span>{item.name} x{item.qty}</span>
            <b>{formatMoney(item.qty * item.price, country.currency)}</b>
          </div>
        ))}

        <p style={{ marginTop: 16 }}>
          {t.subtotal}: {formatMoney(subtotal, country.currency)}
        </p>
        <p>{t.discount}: -{formatMoney(discount, country.currency)}</p>
        <p>{t.shipping}: {formatMoney(shipping, country.currency)}</p>
        <p>{t.tax}: {country.taxName}</p>
        <h2>{t.total}: {formatMoney(total, country.currency)}</h2>
        <p>{t.paymentVia} <b>{payment}</b></p>
      </div>

      <div style={{ display: "flex", gap: 12, marginTop: 18 }}>
        <button
          className="secondary"
          onClick={() =>
            setItems([...items, { name: "New Item", qty: 1, price: 0 }])
          }
        >
          + Item
        </button>
        <button onClick={handleCreate}>{t.save}</button>
      </div>
    </div>
  );
}