"use client";
import { useState } from "react";
import { money } from "../lib/invoice";
import { ui, UiLang } from "../lib/i18n";

/* eslint-disable @typescript-eslint/no-explicit-any */

type Item = { name: string; qty: number; price: number };

const extra = {
  id: {
    title: "Buat Invoice Global",
    sub: "Isi, lihat preview langsung, simpan. Beres.",
    s1: "Data Klien",
    s2: "Negara dan Pembayaran",
    s3: "Item dan Total",
    clientName: "NAMA KLIEN *",
    clientPlaceholder: "Klien / nama perusahaan",
    whatsapp: "WHATSAPP",
    email: "EMAIL",
    country: "NEGARA / MATA UANG / PAJAK",
    paymentMethod: "METODE PEMBAYARAN",
    discount: "DISKON",
    shipping: "ONGKIR",
    due: "JATUH TEMPO",
    days: "hari",
    itemName: "NAMA ITEM",
    itemPlaceholder: "cth: Jasa Website",
    qty: "JUMLAH",
    price: "HARGA",
    delete: "Hapus",
    billedTo: "Ditagihkan ke",
    subtotal: "Subtotal",
    total: "Total",
    payment: "Pembayaran",
    addItem: "Tambah Item",
    save: "Simpan Invoice",
    bankTransfer: "Transfer Bank",
    cash: "Tunai",
    creditCard: "Kartu Kredit",
    defaultItem: "Jasa Freelance",
    preview: "PREVIEW LANGSUNG",
    needClient: "Isi nama klien dulu",
    needItem: "Minimal 1 item berharga di atas 0",
    tax: "Pajak",
  },
  en: {
    title: "Create Global Invoice",
    sub: "Fill it, watch the live preview, save. Done.",
    s1: "Client Details",
    s2: "Country and Payment",
    s3: "Items and Total",
    clientName: "CLIENT NAME *",
    clientPlaceholder: "Client / company name",
    whatsapp: "WHATSAPP",
    email: "EMAIL",
    country: "COUNTRY / CURRENCY / TAX",
    paymentMethod: "PAYMENT METHOD",
    discount: "DISCOUNT",
    shipping: "SHIPPING",
    due: "DUE IN",
    days: "days",
    itemName: "ITEM NAME",
    itemPlaceholder: "e.g. Website Service",
    qty: "QTY",
    price: "PRICE",
    delete: "Delete",
    billedTo: "Billed to",
    subtotal: "Subtotal",
    total: "Total",
    payment: "Payment",
    addItem: "Add Item",
    save: "Save Invoice",
    bankTransfer: "Bank Transfer",
    cash: "Cash",
    creditCard: "Credit Card",
    defaultItem: "Freelance Service",
    preview: "LIVE PREVIEW",
    needClient: "Enter a client name first",
    needItem: "At least 1 item priced above 0",
    tax: "Tax",
  },
} as const;

const COUNTRIES = [
  { code: "ID", flag: "🇮🇩", country: "Indonesia", currency: "IDR", taxName: "PPN", taxRate: 11, color: "#fbbf24" },
  { code: "US", flag: "🇺🇸", country: "United States", currency: "USD", taxName: "Sales Tax", taxRate: 8, color: "#34d399" },
  { code: "JP", flag: "🇯🇵", country: "Japan", currency: "JPY", taxName: "Consumption Tax", taxRate: 10, color: "#fb7185" },
  { code: "SG", flag: "🇸🇬", country: "Singapore", currency: "SGD", taxName: "GST", taxRate: 9, color: "#38bdf8" },
  { code: "MY", flag: "🇲🇾", country: "Malaysia", currency: "MYR", taxName: "SST", taxRate: 8, color: "#a78bfa" },
  { code: "GB", flag: "🇬🇧", country: "United Kingdom", currency: "GBP", taxName: "VAT", taxRate: 20, color: "#f472b6" },
  { code: "AU", flag: "🇦🇺", country: "Australia", currency: "AUD", taxName: "GST", taxRate: 10, color: "#2dd4bf" },
];

const PAYMENTS: [string, string][] = [
  ["Bank Transfer", "🏦"],
  ["QRIS", "📱"],
  ["Wise", "🌍"],
  ["PayPal", "🅿️"],
  ["Cash", "💵"],
  ["Credit Card", "💳"],
];

const fieldLabel: React.CSSProperties = {
  display: "block",
  fontSize: 11,
  fontWeight: 950,
  letterSpacing: 1.2,
  color: "#b6b6c8",
  marginBottom: 7,
};

const field: React.CSSProperties = {
  width: "100%",
  boxSizing: "border-box",
  background: "#0b0b12",
  color: "#fff",
  border: "1.5px solid #2e2e42",
  borderRadius: 15,
  padding: "12px 15px",
  fontWeight: 650,
  fontSize: 14.5,
  outline: "none",
};

const section: React.CSSProperties = {
  borderRadius: 24,
  padding: 22,
  background: "linear-gradient(155deg, rgba(167,139,250,.10), #0e0e16 58%)",
  border: "1px solid rgba(167,139,250,.32)",
  boxShadow: "0 20px 40px rgba(0,0,0,.4)",
};

function SectionTitle({ n, icon, text }: any) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 18 }}>
      <span
        style={{
          width: 38,
          height: 38,
          borderRadius: 13,
          display: "grid",
          placeItems: "center",
          fontWeight: 950,
          fontSize: 15,
          color: "#14092e",
          background: "linear-gradient(135deg,#a78bfa,#ec4899)",
          boxShadow: "0 10px 24px rgba(167,139,250,.45)",
        }}
      >
        {n}
      </span>
      <h3 style={{ margin: 0, fontSize: 17.5, fontWeight: 950, color: "#fff" }}>
        {icon} {text}
      </h3>
    </div>
  );
}

export default function CreateInvoice({ lang, defaultClient, onCreate }: any) {
  const t = ui[(lang as UiLang) || "en"] || ui.en;
  const x = extra[(lang as UiLang) || "en"] || extra.en;

  const [client, setClient] = useState<string>(defaultClient || "");
  const [whatsapp, setWhatsapp] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [countryCode, setCountryCode] = useState<string>("ID");
  const [paymentMethod, setPaymentMethod] = useState<string>("Bank Transfer");
  const [discount, setDiscount] = useState<number>(0);
  const [shipping, setShipping] = useState<number>(0);
  const [dueDays, setDueDays] = useState<number>(14);
  const [items, setItems] = useState<Item[]>([
    { name: x.defaultItem, qty: 1, price: 1000000 },
  ]);

  const c = COUNTRIES.find((k) => k.code === countryCode) || COUNTRIES[0];
  const subtotal = items.reduce((s, it) => s + it.qty * it.price, 0);
  const safeDiscount = Math.min(Math.max(discount, 0), subtotal);
  const taxable = subtotal - safeDiscount;
  const taxAmount = taxable * (c.taxRate / 100);
  const total = taxable + taxAmount + Math.max(shipping, 0);
  const valid =
    client.trim().length > 0 &&
    items.some((it) => it.name.trim() && it.qty > 0 && it.price > 0);

  const paymentLabel = (v: string) =>
    v === "Bank Transfer"
      ? x.bankTransfer
      : v === "Cash"
        ? x.cash
        : v === "Credit Card"
          ? x.creditCard
          : v;

  const setItem = (i: number, patch: Partial<Item>) =>
    setItems(items.map((y, j) => (j === i ? { ...y, ...patch } : y)));

  const save = () => {
    if (!valid) return;
    const due = new Date();
    due.setDate(due.getDate() + dueDays);
    onCreate({
      id: `inv-${Date.now()}`,
      number: `INV-${new Date().getFullYear()}-${String(Math.floor(100 + Math.random() * 900))}`,
      client: client.trim(),
      whatsapp,
      email,
      country: c.country,
      currency: c.currency,
      taxName: c.taxName,
      taxRate: c.taxRate,
      paymentMethod,
      discount: safeDiscount,
      shipping: Math.max(shipping, 0),
      items: items.filter((it) => it.name.trim()),
      paidAmount: 0,
      status: "unpaid",
      dueDate: due.toISOString().slice(0, 10),
    });
  };

  return (
    <div style={{ display: "grid", gap: 20, position: "relative" }}>
      <div
        style={{
          position: "absolute",
          top: -80,
          right: -40,
          width: 500,
          height: 360,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(167,139,250,.22), transparent 70%)",
          pointerEvents: "none",
        }}
      />

      <div style={{ position: "relative" }}>
        <span style={{ fontSize: 11, fontWeight: 950, letterSpacing: 2.5, color: "#a78bfa" }}>
          INVOICEKU • CREATE
        </span>
        <h2 style={{ margin: "6px 0 0", fontSize: 40, fontWeight: 950, letterSpacing: -1.2, color: "#fff", lineHeight: 1 }}>
          ➕ {x.title}
        </h2>
        <p style={{ margin: "10px 0 0", fontSize: 14.5, fontWeight: 650, color: "#b6b6c8" }}>{x.sub}</p>
      </div>

      <div style={{ ...section, position: "relative" }}>
        <SectionTitle n="1" icon="👤" text={x.s1} />
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))", gap: 14 }}>
          <div>
            <label style={fieldLabel}>{x.clientName}</label>
            <input
              style={{ ...field, borderColor: client.trim() ? "rgba(52,211,153,.6)" : "#2e2e42" }}
              value={client}
              onChange={(e) => setClient(e.target.value)}
              placeholder={x.clientPlaceholder}
            />
          </div>
          <div>
            <label style={fieldLabel}>💬 {x.whatsapp}</label>
            <input style={field} value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} placeholder="+62 / +1 / +44..." />
          </div>
          <div>
            <label style={fieldLabel}>✉️ {x.email}</label>
            <input style={field} type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="client@company.com" />
          </div>
        </div>
      </div>

      <div style={{ ...section, position: "relative" }}>
        <SectionTitle n="2" icon="🌍" text={x.s2} />
        <label style={fieldLabel}>{x.country}</label>
        <div style={{ display: "flex", gap: 9, flexWrap: "wrap" }}>
          {COUNTRIES.map((k) => {
            const active = countryCode === k.code;
            return (
              <button
                key={k.code}
                onClick={() => setCountryCode(k.code)}
                style={{
                  padding: "10px 15px",
                  borderRadius: 16,
                  cursor: "pointer",
                  textAlign: "left",
                  transition: "all .2s ease",
                  background: active ? `linear-gradient(135deg, ${k.color}38, ${k.color}14)` : "#12121c",
                  border: `1.5px solid ${active ? k.color : "#2a2a3c"}`,
                  boxShadow: active ? `0 12px 26px ${k.color}40` : "none",
                  transform: active ? "translateY(-2px)" : "none",
                }}
              >
                <span style={{ display: "block", fontSize: 14, fontWeight: 950, color: "#fff" }}>
                  {k.flag} {k.country}
                </span>
                <span style={{ display: "block", marginTop: 2, fontSize: 11.5, fontWeight: 850, color: active ? k.color : "#8b8b9c" }}>
                  {k.currency} • {k.taxName} {k.taxRate}%
                </span>
              </button>
            );
          })}
        </div>

        <label style={{ ...fieldLabel, marginTop: 20 }}>{x.paymentMethod}</label>
        <div style={{ display: "flex", gap: 9, flexWrap: "wrap" }}>
          {PAYMENTS.map(([v, icon]) => {
            const active = paymentMethod === v;
            return (
              <button
                key={v}
                onClick={() => setPaymentMethod(v)}
                style={{
                  padding: "10px 17px",
                  borderRadius: 999,
                  cursor: "pointer",
                  fontSize: 13.5,
                  fontWeight: 900,
                  transition: "all .2s ease",
                  background: active ? "linear-gradient(135deg,#a78bfa,#7c3aed)" : "#12121c",
                  color: active ? "#fff" : "#b6b6c8",
                  border: `1.5px solid ${active ? "#a78bfa" : "#2a2a3c"}`,
                  boxShadow: active ? "0 12px 26px rgba(167,139,250,.42)" : "none",
                }}
              >
                {icon} {paymentLabel(v)}
              </button>
            );
          })}
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", gap: 14, marginTop: 20 }}>
          <div>
            <label style={fieldLabel}>🏷️ {x.discount} ({c.currency})</label>
            <input style={field} type="number" min={0} value={discount} onChange={(e) => setDiscount(Number(e.target.value) || 0)} />
          </div>
          <div>
            <label style={fieldLabel}>🚚 {x.shipping} ({c.currency})</label>
            <input style={field} type="number" min={0} value={shipping} onChange={(e) => setShipping(Number(e.target.value) || 0)} />
          </div>
          <div>
            <label style={fieldLabel}>📅 {x.due}</label>
            <div style={{ display: "flex", gap: 7 }}>
              {[7, 14, 30].map((d) => (
                <button
                  key={d}
                  onClick={() => setDueDays(d)}
                  style={{
                    flex: 1,
                    padding: "12px 0",
                    borderRadius: 14,
                    cursor: "pointer",
                    fontSize: 13,
                    fontWeight: 950,
                    background: dueDays === d ? "linear-gradient(135deg,#f472b6,#db2777)" : "#12121c",
                    color: dueDays === d ? "#fff" : "#b6b6c8",
                    border: `1.5px solid ${dueDays === d ? "#f472b6" : "#2a2a3c"}`,
                  }}
                >
                  {d} {x.days}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div style={{ ...section, position: "relative" }}>
        <SectionTitle n="3" icon="🧾" text={x.s3} />
        <div style={{ display: "grid", gap: 12 }}>
          {items.map((it, i) => (
            <div
              key={i}
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 90px 170px 150px auto",
                gap: 10,
                alignItems: "end",
                background: "rgba(0,0,0,.28)",
                border: "1px solid #26263a",
                borderRadius: 18,
                padding: 14,
              }}
            >
              <div>
                <label style={fieldLabel}>{x.itemName}</label>
                <input style={field} value={it.name} placeholder={x.itemPlaceholder} onChange={(e) => setItem(i, { name: e.target.value })} />
              </div>
              <div>
                <label style={fieldLabel}>{x.qty}</label>
                <input style={field} type="number" min={1} value={it.qty} onChange={(e) => setItem(i, { qty: Math.max(Number(e.target.value) || 0, 0) })} />
              </div>
              <div>
                <label style={fieldLabel}>{x.price} ({c.currency})</label>
                <input style={field} type="number" min={0} value={it.price} onChange={(e) => setItem(i, { price: Math.max(Number(e.target.value) || 0, 0) })} />
              </div>
              <div>
                <label style={fieldLabel}>= {x.subtotal.toUpperCase()}</label>
                <p style={{ margin: 0, padding: "12px 4px", fontSize: 15, fontWeight: 950, color: "#a78bfa", whiteSpace: "nowrap" }}>
                  {money(c.currency, it.qty * it.price)}
                </p>
              </div>
              <button
                disabled={items.length === 1}
                onClick={() => setItems(items.filter((_, j) => j !== i))}
                style={{
                  padding: "12px 16px",
                  borderRadius: 999,
                  fontWeight: 900,
                  cursor: items.length === 1 ? "not-allowed" : "pointer",
                  opacity: items.length === 1 ? 0.35 : 1,
                  background: "rgba(251,113,133,.12)",
                  color: "#fb7185",
                  border: "1.5px solid rgba(251,113,133,.5)",
                }}
              >
                🗑️ {x.delete}
              </button>
            </div>
          ))}
        </div>
        <button
          onClick={() => setItems([...items, { name: "", qty: 1, price: 0 }])}
          style={{
            marginTop: 14,
            width: "100%",
            padding: "14px 0",
            borderRadius: 16,
            fontWeight: 950,
            fontSize: 14,
            cursor: "pointer",
            background: "rgba(167,139,250,.10)",
            color: "#c4b5fd",
            border: "1.5px dashed rgba(167,139,250,.6)",
          }}
        >
          ➕ {x.addItem}
        </button>
      </div>

      <div
        style={{
          position: "relative",
          borderRadius: 28,
          padding: 28,
          overflow: "hidden",
          color: "#fff",
          background: `linear-gradient(140deg, ${c.color}30, #101018 52%, rgba(167,139,250,.16))`,
          border: `1.5px solid ${c.color}66`,
          boxShadow: `0 28px 56px rgba(0,0,0,.5), 0 0 40px ${c.color}22`,
        }}
      >
        <div style={{ position: "absolute", top: -60, right: -20, fontSize: 170, opacity: 0.08 }}>{c.flag}</div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap", position: "relative" }}>
          <p style={{ margin: 0, fontSize: 11, fontWeight: 950, letterSpacing: 3.5, color: "#FFC837" }}>INVOICEKU GLOBAL</p>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <span style={{ background: "rgba(167,139,250,.2)", color: "#c4b5fd", border: "1px solid rgba(167,139,250,.55)", borderRadius: 999, padding: "5px 13px", fontSize: 11, fontWeight: 950, letterSpacing: 1.5 }}>
              👁️ {x.preview}
            </span>
            <span style={{ background: c.color + "2b", color: c.color, border: `1px solid ${c.color}77`, borderRadius: 999, padding: "5px 13px", fontSize: 11, fontWeight: 950 }}>
              {c.flag} {c.code} • {c.currency}
            </span>
          </div>
        </div>

        <h3 style={{ margin: "12px 0 0", fontSize: 32, fontWeight: 950, letterSpacing: -0.8, position: "relative" }}>Invoice</h3>
        <p style={{ margin: "8px 0 0", fontSize: 14, fontWeight: 650, color: "#c9c9d8", position: "relative" }}>
          {x.billedTo}: <b style={{ color: "#fff", fontSize: 16 }}>{client.trim() || x.clientPlaceholder}</b>
          {email ? ` • ✉️ ${email}` : ""}
          {whatsapp ? ` • 💬 ${whatsapp}` : ""}
        </p>

        <div style={{ borderTop: "1px solid #2e2e42", marginTop: 20, paddingTop: 16, display: "grid", gap: 10, position: "relative" }}>
          {items.map((it, i) => (
            <div key={i} style={{ display: "flex", justifyContent: "space-between", gap: 16, fontSize: 14.5, fontWeight: 700, color: "#e2e2ec" }}>
              <span>
                {it.name || "—"} <span style={{ color: "#8b8b9c" }}>×{it.qty}</span>
              </span>
              <b>{money(c.currency, it.qty * it.price)}</b>
            </div>
          ))}
        </div>

        <div style={{ marginLeft: "auto", width: 320, maxWidth: "100%", marginTop: 20, display: "grid", gap: 8, fontSize: 14, fontWeight: 700, color: "#c9c9d8", position: "relative" }}>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span>{x.subtotal}</span>
            <span>{money(c.currency, subtotal)}</span>
          </div>
          {safeDiscount > 0 && (
            <div style={{ display: "flex", justifyContent: "space-between", color: "#34d399" }}>
              <span>🏷️ {x.discount}</span>
              <span>-{money(c.currency, safeDiscount)}</span>
            </div>
          )}
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span>{x.tax} • {c.taxName} {c.taxRate}%</span>
            <span>{money(c.currency, taxAmount)}</span>
          </div>
          {shipping > 0 && (
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span>🚚 {x.shipping}</span>
              <span>{money(c.currency, shipping)}</span>
            </div>
          )}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderTop: `2px solid ${c.color}`, paddingTop: 12, marginTop: 4 }}>
            <span style={{ fontSize: 15, fontWeight: 950, color: "#fff" }}>{x.total}</span>
            <span style={{ fontSize: 24, fontWeight: 950, color: c.color, letterSpacing: -0.5 }}>{money(c.currency, total)}</span>
          </div>
          <p style={{ margin: 0, fontSize: 12.5, fontWeight: 650, color: "#9a9aa8", textAlign: "right" }}>
            {x.payment}: {paymentLabel(paymentMethod)} • {c.flag} {c.country} • 📅 {dueDays} {x.days}
          </p>
        </div>
      </div>

      <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap", position: "relative" }}>
        <button
          onClick={save}
          disabled={!valid}
          style={{
            flex: 1,
            minWidth: 240,
            padding: "17px 28px",
            borderRadius: 999,
            fontWeight: 950,
            fontSize: 16,
            border: "none",
            cursor: valid ? "pointer" : "not-allowed",
            opacity: valid ? 1 : 0.45,
            background: "linear-gradient(135deg,#a78bfa,#7c3aed 55%,#ec4899)",
            color: "#fff",
            boxShadow: valid ? "0 18px 38px rgba(124,58,237,.45)" : "none",
          }}
        >
          💾 {x.save} • {money(c.currency, total)}
        </button>
        {!valid && (
          <span style={{ fontSize: 13, fontWeight: 850, color: "#fbbf24" }}>
            ⚠️ {!client.trim() ? x.needClient : x.needItem}
          </span>
        )}
      </div>
    </div>
  );
}