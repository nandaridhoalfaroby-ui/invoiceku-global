"use client";
import { useState } from "react";

/* eslint-disable @typescript-eslint/no-explicit-any */

const totalOf = (inv: any) => inv.total ?? inv.totalAmount ?? inv.amount ?? 0;
const paidOf = (inv: any) =>
  inv.paidAmount ?? inv.amountPaid ??
  (Array.isArray(inv.payments) ? inv.payments.reduce((s: number, p: any) => s + (p.amount || 0), 0) : 0);

/* Status SELALU dihitung dari uang, bukan label tersimpan.
   Ini yang nyamain Dashboard / Invoices / Reports. */
export function statusOf(inv: any): "paid" | "partial" | "unpaid" {
  const total = totalOf(inv), paid = paidOf(inv);
  if (total > 0 && paid >= total) return "paid";
  if (paid > 0) return "partial";
  return "unpaid";
}

function money(currency: string, n: number) {
  try {
    return new Intl.NumberFormat(currency === "IDR" ? "id-ID" : "en-US", {
      style: "currency", currency,
      minimumFractionDigits: currency === "IDR" || currency === "JPY" ? 0 : 2,
      maximumFractionDigits: currency === "IDR" || currency === "JPY" ? 0 : 2,
    }).format(n);
  } catch { return `${currency} ${n.toLocaleString("en-US")}`; }
}

const btn: React.CSSProperties = {
  padding: "9px 16px", borderRadius: 999, fontSize: 13, fontWeight: 800, cursor: "pointer",
  background: "transparent", color: "#fff", border: "2px solid #3f3f46",
};

export default function InvoiceList({ invoices, setInvoices, t }: any) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const shown = invoices.filter((inv: any) => {
    const q = search.toLowerCase();
    const matchQ = !q || (inv.clientName || "").toLowerCase().includes(q) || (inv.number || inv.id || "").toLowerCase().includes(q);
    const matchF = filter === "all" || statusOf(inv) === filter;
    return matchQ && matchF;
  });

  const update = (id: string, patch: any) =>
    setInvoices(invoices.map((inv: any) => (inv.id === id ? { ...inv, ...patch } : inv)));

  const partial = (inv: any) => {
    const remaining = totalOf(inv) - paidOf(inv);
    const input = prompt(`Partial payment (${inv.currency}), remaining ${money(inv.currency, remaining)}`, String(remaining));
    if (input === null) return;
    const amount = Number(input.replace(/[^0-9.]/g, ""));
    if (!amount || amount <= 0) return alert("Invalid amount");
    update(inv.id, { paidAmount: Math.min(paidOf(inv) + amount, totalOf(inv)) });
  };

  const badge = (s: string) => ({
    borderRadius: 999, padding: "4px 12px", fontSize: 11, fontWeight: 900,
    background: s === "paid" ? "#34d399" : s === "partial" ? "#FFC837" : "#27272a",
    color: s === "unpaid" ? "#d4d4d8" : "#18181b",
  } as React.CSSProperties);

  return (
    <div style={{ display: "grid", gap: 16 }}>
      <h2 style={{ margin: 0, fontSize: 28, fontWeight: 900, color: "#fff" }}>{t?.invoices || "Invoices"}</h2>

      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 14 }}>
        <div>
          <label style={{ display: "block", fontSize: 11, fontWeight: 900, letterSpacing: 1, color: "#a1a1aa", marginBottom: 6 }}>SEARCH</label>
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search invoice / client..."
            style={{ width: "100%", background: "#09090b", color: "#fff", border: "2px solid #27272a", borderRadius: 14, padding: "11px 14px", fontWeight: 600, outline: "none" }} />
        </div>
        <div>
          <label style={{ display: "block", fontSize: 11, fontWeight: 900, letterSpacing: 1, color: "#a1a1aa", marginBottom: 6 }}>STATUS</label>
          <select value={filter} onChange={(e) => setFilter(e.target.value)}
            style={{ width: "100%", background: "#09090b", color: "#fff", border: "2px solid #27272a", borderRadius: 14, padding: "11px 14px", fontWeight: 600, outline: "none" }}>
            <option value="all">All</option>
            <option value="paid">Paid</option>
            <option value="partial">Partial</option>
            <option value="unpaid">Unpaid</option>
          </select>
        </div>
      </div>

      {shown.map((inv: any) => {
        const total = totalOf(inv), paid = paidOf(inv), status = statusOf(inv);
        return (
          <div key={inv.id} style={{ background: "#18181b", border: "2px solid #27272a", borderRadius: 24, padding: 20, boxShadow: "0 20px 40px rgba(0,0,0,.35)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 16, flexWrap: "wrap" }}>
              <div>
                <p style={{ margin: 0, fontSize: 16, fontWeight: 900, color: "#fff" }}>
                  {inv.number || inv.id} - {inv.clientName}
                </p>
                <p style={{ margin: "6px 0 0", fontSize: 13, fontWeight: 600, color: "#d4d4d8" }}>
                  {inv.country}{inv.email ? ` • ${inv.email}` : ""}
                </p>
                <p style={{ margin: "4px 0 0", fontSize: 13, fontWeight: 600, color: "#a1a1aa" }}>
                  Due: {inv.dueDate} • {inv.taxName} {inv.taxRate}% • {inv.paymentMethod}
                </p>
                {(inv.items || []).map((it: any, i: number) => (
                  <p key={i} style={{ margin: "4px 0 0", fontSize: 13, fontWeight: 600, color: "#d4d4d8" }}>
                    {it.name} x{it.qty} — {money(inv.currency, it.qty * it.price)}
                  </p>
                ))}
              </div>
              <div style={{ textAlign: "right" }}>
                <span style={badge(status)}>{status.toUpperCase()}</span>
                <p style={{ margin: "10px 0 0", fontSize: 20, fontWeight: 900, color: "#fff" }}>{money(inv.currency, total)}</p>
                <p style={{ margin: "4px 0 0", fontSize: 13, fontWeight: 700, color: "#a1a1aa" }}>
                  Paid: {money(inv.currency, paid)} • Remaining: {money(inv.currency, Math.max(total - paid, 0))}
                </p>
              </div>
            </div>

            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 16 }}>
              <button style={btn} onClick={() => update(inv.id, { paidAmount: total })}>Mark as Paid</button>
              <button style={btn} onClick={() => update(inv.id, { paidAmount: 0 })}>Mark as Unpaid</button>
              <button style={btn} onClick={() => partial(inv)}>Partial Payment</button>
              <button style={btn} onClick={() => window.print()}>Download PDF</button>
              <a href={`https://wa.me/${(inv.whatsapp || "").replace(/[^0-9]/g, "")}?text=${encodeURIComponent(`Invoice ${inv.number || inv.id} total ${money(inv.currency, total)}`)}`}
                target="_blank" rel="noreferrer"
                style={{ ...btn, background: "#22c55e", color: "#052e16", border: "2px solid #22c55e", textDecoration: "none" }}>
                WhatsApp
              </a>
              <a href={`mailto:${inv.email || ""}?subject=${encodeURIComponent("Invoice " + (inv.number || inv.id))}`}
                style={{ ...btn, textDecoration: "none" }}>
                Email
              </a>
              <button style={{ ...btn, background: "rgba(239,68,68,.12)", color: "#f87171", border: "2px solid rgba(239,68,68,.45)" }}
                onClick={() => confirm("Delete this invoice?") && setInvoices(invoices.filter((x: any) => x.id !== inv.id))}>
                Delete
              </button>
            </div>
          </div>
        );
      })}

      {shown.length === 0 && (
        <p style={{ textAlign: "center", fontWeight: 700, color: "#71717a", padding: 32 }}>No invoices found.</p>
      )}
    </div>
  );
}