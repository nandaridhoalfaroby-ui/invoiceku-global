"use client";
import { useMemo, useState } from "react";

/* eslint-disable @typescript-eslint/no-explicit-any */

const COUNTRIES = [
  { code: "ID", name: "Indonesia", currency: "IDR", taxName: "PPN", taxRate: 11 },
  { code: "US", name: "United States", currency: "USD", taxName: "Sales Tax", taxRate: 8 },
  { code: "JP", name: "Japan", currency: "JPY", taxName: "Consumption Tax", taxRate: 10 },
  { code: "SG", name: "Singapore", currency: "SGD", taxName: "GST", taxRate: 9 },
  { code: "MY", name: "Malaysia", currency: "MYR", taxName: "SST", taxRate: 8 },
  { code: "AU", name: "Australia", currency: "AUD", taxName: "GST", taxRate: 10 },
  { code: "GB", name: "United Kingdom", currency: "GBP", taxName: "VAT", taxRate: 20 },
  { code: "DE", name: "Germany", currency: "EUR", taxName: "VAT", taxRate: 19 },
  { code: "FR", name: "France", currency: "EUR", taxName: "VAT", taxRate: 20 },
  { code: "NL", name: "Netherlands", currency: "EUR", taxName: "VAT", taxRate: 21 },
  { code: "IN", name: "India", currency: "INR", taxName: "GST", taxRate: 18 },
  { code: "AE", name: "UAE", currency: "AED", taxName: "VAT", taxRate: 5 },
];

const PAYMENTS = ["Bank Transfer", "QRIS", "Wise", "【entity-PayPal¦canonical_name=PayPal】", "Cash"];

function money(currency: string, n: number) {
  try {
    return new Intl.NumberFormat(currency === "IDR" ? "id-ID" : "en-US", {
      style: "currency", currency,
      minimumFractionDigits: currency === "IDR" || currency === "JPY" ? 0 : 2,
      maximumFractionDigits: currency === "IDR" || currency === "JPY" ? 0 : 2,
    }).format(n);
  } catch {
    return `${currency} ${n.toLocaleString("en-US")}`;
  }
}

const input: React.CSSProperties = {
  width: "100%", background: "#09090b", color: "#fff", border: "2px solid #27272a",
  borderRadius: 14, padding: "11px 14px", fontSize: 14, fontWeight: 600, outline: "none",
};
const label: React.CSSProperties = {
  display: "block", fontSize: 11, fontWeight: 900, letterSpacing: 1,
  textTransform: "uppercase", color: "#a1a1aa", marginBottom: 6,
};

export default function CreateInvoice({ t, defaultClient, onCreate }: any) {
  const [clientName, setClientName] = useState(defaultClient || "");
  const [whatsapp, setWhatsapp] = useState("");
  const [email, setEmail] = useState("");
  const [countryCode, setCountryCode] = useState("ID");
  const [paymentMethod, setPaymentMethod] = useState("Bank Transfer");
  const [discount, setDiscount] = useState(0);
  const [shipping, setShipping] = useState(0);
  const [items, setItems] = useState([{ name: "Freelance Service", qty: 1, price: 1000000 }]);

  const country = COUNTRIES.find((c) => c.code === countryCode) || COUNTRIES[0];

  const calc = useMemo(() => {
    const subtotal = items.reduce((s, it) => s + it.qty * it.price, 0);
    const taxable = Math.max(subtotal - discount, 0);
    const taxAmount = Math.round(taxable * (country.taxRate / 100));
    const total = taxable + taxAmount + shipping;
    return { subtotal, taxAmount, total };
  }, [items, discount, shipping, country]);

  const setItem = (i: number, patch: any) =>
    setItems(items.map((it, idx) => (idx === i ? { ...it, ...patch } : it)));

  const save = () => {
    if (!clientName.trim()) return alert("Client name is required");
    onCreate({
      id: `INV-${new Date().getFullYear()}-${String(Date.now()).slice(-3)}`,
      number: `INV-${new Date().getFullYear()}-${String(Date.now()).slice(-3)}`,
      clientName: clientName.trim(),
      whatsapp, email,
      country: country.name, countryCode: country.code,
      currency: country.currency,
      taxName: country.taxName, taxRate: country.taxRate,
      paymentMethod, items,
      subtotal: calc.subtotal, discount, shipping,
      taxAmount: calc.taxAmount, total: calc.total,
      paidAmount: 0, status: "unpaid",
      issueDate: new Date().toISOString().slice(0, 10),
      dueDate: new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10),
    });
  };

  return (
    <div style={{ background: "#18181b", border: "2px solid #27272a", borderRadius: 24, padding: 24, boxShadow: "0 20px 40px rgba(0,0,0,.35)" }}>
      <h2 style={{ margin: "0 0 20px", fontSize: 22, fontWeight: 900, color: "#fff" }}>
        {t?.createTitle || "Create Global Invoice"}
      </h2>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", gap: 14 }}>
        <div><label style={label}>Client Name</label>
          <input style={input} value={clientName} onChange={(e) => setClientName(e.target.value)} placeholder="Client / company name" /></div>
        <div><label style={label}>WhatsApp</label>
          <input style={input} value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} placeholder="+62 / +1 / +44..." /></div>
        <div><label style={label}>Email</label>
          <input style={input} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="client@company.com" /></div>
        <div><label style={label}>Country / Currency / Tax</label>
          <select style={input} value={countryCode} onChange={(e) => setCountryCode(e.target.value)}>
            {COUNTRIES.map((c) => (
              <option key={c.code} value={c.code}>{c.code} - {c.name} - {c.currency} - {c.taxName} {c.taxRate}%</option>
            ))}
          </select></div>
        <div><label style={label}>Payment Method</label>
          <select style={input} value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
            {PAYMENTS.map((p) => <option key={p}>{p}</option>)}
          </select></div>
        <div><label style={label}>Discount ({country.currency})</label>
          <input style={input} type="number" value={discount} onChange={(e) => setDiscount(+e.target.value || 0)} /></div>
        <div><label style={label}>Shipping ({country.currency})</label>
          <input style={input} type="number" value={shipping} onChange={(e) => setShipping(+e.target.value || 0)} /></div>
      </div>

      <p style={{ margin: "14px 0 0", fontSize: 13, fontWeight: 700, color: "#d4d4d8" }}>
        Detected: {country.name} ({country.code})<br />
        Currency: {country.currency} • Tax: {country.taxName} {country.taxRate}%
      </p>

      <h3 style={{ margin: "22px 0 12px", fontSize: 16, fontWeight: 900, color: "#fff" }}>Items</h3>
      <div style={{ display: "grid", gap: 10 }}>
        {items.map((it, i) => (
          <div key={i} style={{ display: "grid", gridTemplateColumns: "2fr 120px 1fr auto", gap: 10, alignItems: "end" }}>
            <div><label style={label}>Item Name</label>
              <input style={input} value={it.name} onChange={(e) => setItem(i, { name: e.target.value })} /></div>
            <div><label style={label}>Qty</label>
              <input style={input} type="number" min={1} value={it.qty} onChange={(e) => setItem(i, { qty: Math.max(+e.target.value || 1, 1) })} /></div>
            <div><label style={label}>Price ({country.currency})</label>
              <input style={input} type="number" value={it.price} onChange={(e) => setItem(i, { price: +e.target.value || 0 })} /></div>
            <button onClick={() => setItems(items.filter((_, idx) => idx !== i))}
              style={{ padding: "11px 16px", borderRadius: 999, fontWeight: 800, cursor: "pointer", background: "rgba(239,68,68,.12)", color: "#f87171", border: "2px solid rgba(239,68,68,.45)" }}>
              Delete
            </button>
          </div>
        ))}
      </div>

      {/* ===== PREVIEW: kertas putih, teks gelap eksplisit ===== */}
      <div style={{ marginTop: 22, background: "#ffffff", color: "#18181b", borderRadius: 20, padding: 28, boxShadow: "0 20px 40px rgba(0,0,0,.35)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 16, flexWrap: "wrap" }}>
          <div>
            <p style={{ margin: 0, fontSize: 11, fontWeight: 900, letterSpacing: 3, color: "#b45309" }}>INVOICEKU GLOBAL</p>
            <h3 style={{ margin: "4px 0 0", fontSize: 26, fontWeight: 900, color: "#09090b" }}>Invoice</h3>
            <p style={{ margin: "6px 0 0", fontSize: 13, fontWeight: 600, color: "#52525b" }}>
              Billed to: <b style={{ color: "#18181b" }}>{clientName || "Client / company name"}</b>
              {email ? ` • ${email}` : ""}
            </p>
          </div>
          <span style={{ background: "#18181b", color: "#FFC837", borderRadius: 999, padding: "5px 12px", fontSize: 11, fontWeight: 900 }}>
            {country.code} • {country.currency}
          </span>
        </div>

        <div style={{ marginTop: 20, borderTop: "2px solid #e4e4e7" }}>
          {items.map((it, i) => (
            <div key={i} style={{ display: "flex", justifyContent: "space-between", gap: 16, padding: "12px 0", borderBottom: "1px solid #e4e4e7" }}>
              <span style={{ fontSize: 14, fontWeight: 700, color: "#18181b" }}>
                {it.name || "Item"} <span style={{ color: "#71717a" }}>x{it.qty}</span>
              </span>
              <span style={{ fontSize: 14, fontWeight: 800, color: "#18181b" }}>{money(country.currency, it.qty * it.price)}</span>
            </div>
          ))}
        </div>

        <div style={{ marginTop: 16, marginLeft: "auto", width: 300, maxWidth: "100%", display: "grid", gap: 6 }}>
          {[
            ["Subtotal", money(country.currency, calc.subtotal)],
            ...(discount > 0 ? [["Discount", "-" + money(country.currency, discount)]] : []),
            [`${country.taxName} ${country.taxRate}%`, money(country.currency, calc.taxAmount)],
            ...(shipping > 0 ? [["Shipping", money(country.currency, shipping)]] : []),
          ].map(([k, v]) => (
            <div key={k} style={{ display: "flex", justifyContent: "space-between", fontSize: 13, fontWeight: 700, color: "#52525b" }}>
              <span>{k}</span><span style={{ color: "#18181b" }}>{v}</span>
            </div>
          ))}
          <div style={{ display: "flex", justifyContent: "space-between", borderTop: "2px solid #18181b", paddingTop: 10, fontSize: 17, fontWeight: 900, color: "#09090b" }}>
            <span>Total</span><span>{money(country.currency, calc.total)}</span>
          </div>
          <p style={{ margin: "6px 0 0", fontSize: 12, fontWeight: 600, color: "#71717a" }}>
            Payment: {paymentMethod} • {country.name}
          </p>
        </div>
      </div>

      <div style={{ display: "flex", gap: 10, marginTop: 18, flexWrap: "wrap" }}>
        <button onClick={() => setItems([...items, { name: "", qty: 1, price: 0 }])}
          style={{ padding: "12px 20px", borderRadius: 999, fontWeight: 800, cursor: "pointer", background: "transparent", color: "#fff", border: "2px solid #3f3f46" }}>
          + Item
        </button>
        <button onClick={save}
          style={{ padding: "12px 24px", borderRadius: 999, fontWeight: 900, cursor: "pointer", background: "#FFC837", color: "#18181b", border: "2px solid #FFC837" }}>
          Save Invoice
        </button>
      </div>
    </div>
  );
}