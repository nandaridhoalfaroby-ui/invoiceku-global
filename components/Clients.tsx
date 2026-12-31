"use client";
import { useState } from "react";
import { totalOf, paidOf, remainingOf, clientOf, currencyOf, money } from "../lib/invoice";
import { ui, UiLang } from "../lib/i18n";

/* eslint-disable @typescript-eslint/no-explicit-any */
const extra = {
  id: { totalInvoices: "Total Invoice", unpaid: "Belum Lunas", outstanding: "Sisa Tagihan", noClients: "Belum ada klien", subtitle: "Semua klien dari invoice-mu, otomatis terkumpul di sini.", searchPh: "Cari nama klien atau email...", clientsWord: "klien", countriesWord: "negara", sortMost: "Paling Sering", sortName: "Nama A-Z", sortUnpaid: "Paling Nunggak", billed: "Total Ditagih", paid: "Terbayar", settled: "Lunas semua 🎉", emptyDesc: "Buat invoice pertama, kliennya otomatis muncul di sini.", notFound: "Klien tidak ditemukan", notFoundDesc: "Coba kata pencarian lain." },
  en: { totalInvoices: "Total Invoices", unpaid: "Unpaid", outstanding: "Outstanding", noClients: "No clients yet", subtitle: "Every client from your invoices, collected here automatically.", searchPh: "Search client name or email...", clientsWord: "clients", countriesWord: "countries", sortMost: "Most Frequent", sortName: "Name A-Z", sortUnpaid: "Most Unpaid", billed: "Total Billed", paid: "Paid", settled: "All settled 🎉", emptyDesc: "Create your first invoice and the client appears here automatically.", notFound: "No client found", notFoundDesc: "Try a different search." },
} as const;
const PALETTE = ["#f472b6", "#38bdf8", "#a78bfa", "#34d399", "#fbbf24", "#fb7185"];
const CUR_FLAG: Record<string, string> = { IDR: "🇮🇩", USD: "🇺🇸", JPY: "🇯🇵", SGD: "🇸🇬", MYR: "🇲🇾", GBP: "🇬🇧", AUD: "🇦🇺" };

export default function Clients({ invoices, lang, onSelectClient }: any) {
  const t = ui[(lang as UiLang) || "en"] || ui.en;
  const x = extra[(lang as UiLang) || "en"] || extra.en;
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("most");
  const [hover, setHover] = useState<string | null>(null);

  const map = new Map<string, any>();
  for (const inv of invoices) {
    const key = clientOf(inv);
    if (!map.has(key)) map.set(key, { name: key, country: inv.country, email: "", whatsapp: "", count: 0, unpaid: 0, byCur: new Map() });
    const c = map.get(key);
    c.country = inv.country || c.country;
    if (inv.email) c.email = inv.email;
    if (inv.whatsapp) c.whatsapp = inv.whatsapp;
    c.count += 1;
    if (paidOf(inv) < totalOf(inv)) c.unpaid += 1;
    const cur = currencyOf(inv);
    if (!c.byCur.has(cur)) c.byCur.set(cur, { billed: 0, paid: 0, outstanding: 0 });
    const row = c.byCur.get(cur);
    row.billed += totalOf(inv); row.paid += paidOf(inv); row.outstanding += remainingOf(inv);
  }

  let clients = Array.from(map.values());
  const countryCount = new Set(clients.map((c) => c.country)).size;
  const q = search.toLowerCase();
  if (q) clients = clients.filter((c) => c.name.toLowerCase().includes(q) || (c.email || "").toLowerCase().includes(q));
  clients.sort((a, b) => sort === "name" ? a.name.localeCompare(b.name) : sort === "unpaid" ? b.unpaid - a.unpaid || b.count - a.count : b.count - a.count);

  const sorts: [string, string][] = [["most", `🔥 ${x.sortMost}`], ["unpaid", `⏳ ${x.sortUnpaid}`], ["name", `🔤 ${x.sortName}`]];

  return (
    <div style={{ display: "grid", gap: 18, position: "relative" }}>
      <div style={{ position: "absolute", top: -80, right: -40, width: 500, height: 360, borderRadius: "50%", background: "radial-gradient(circle, rgba(244,114,182,.22), transparent 70%)", pointerEvents: "none" }} />
      <div style={{ position: "absolute", top: 320, left: -90, width: 380, height: 300, borderRadius: "50%", background: "radial-gradient(circle, rgba(167,139,250,.13), transparent 70%)", pointerEvents: "none" }} />

      <div style={{ position: "relative", display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 16, flexWrap: "wrap" }}>
        <div>
          <span style={{ fontSize: 11, fontWeight: 950, letterSpacing: 2.5, color: "#f472b6" }}>INVOICEKU • CLIENTS</span>
          <h2 style={{ margin: "6px 0 0", fontSize: 40, fontWeight: 950, letterSpacing: -1.2, color: "#fff", lineHeight: 1 }}>👥 {t.clients}</h2>
          <p style={{ margin: "10px 0 0", fontSize: 14.5, fontWeight: 650, color: "#b6b6c8" }}>{x.subtitle}</p>
        </div>
        <div style={{ display: "flex", gap: 9 }}>
          <span style={{ background: "rgba(244,114,182,.16)", color: "#f472b6", border: "1px solid rgba(244,114,182,.5)", borderRadius: 999, padding: "8px 16px", fontSize: 13, fontWeight: 950 }}>👥 {map.size} {x.clientsWord}</span>
          <span style={{ background: "rgba(56,189,248,.14)", color: "#38bdf8", border: "1px solid rgba(56,189,248,.5)", borderRadius: 999, padding: "8px 16px", fontSize: 13, fontWeight: 950 }}>🌍 {countryCount} {x.countriesWord}</span>
        </div>
      </div>

      {map.size > 0 && (
        <div style={{ position: "relative", display: "grid", gap: 13, borderRadius: 24, padding: 18, background: "linear-gradient(150deg, rgba(244,114,182,.12), #101018 58%)", border: "1px solid rgba(244,114,182,.35)", boxShadow: "0 20px 40px rgba(0,0,0,.4)" }}>
          <div style={{ position: "relative" }}>
            <span style={{ position: "absolute", left: 16, top: "50%", transform: "translateY(-50%)", fontSize: 17 }}>🔍</span>
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={x.searchPh}
              style={{ width: "100%", boxSizing: "border-box", background: "#0b0b12", color: "#fff", border: "1.5px solid #2e2e42", borderRadius: 16, padding: "14px 16px 14px 46px", fontWeight: 650, fontSize: 14.5, outline: "none" }} />
            {search && <button onClick={() => setSearch("")} style={{ position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)", width: 30, height: 30, borderRadius: 99, border: "none", cursor: "pointer", background: "#23232f", color: "#fff", fontWeight: 900 }}>✕</button>}
          </div>
          <div style={{ display: "flex", gap: 9, flexWrap: "wrap" }}>
            {sorts.map(([key, label]) => {
              const active = sort === key;
              return (
                <button key={key} onClick={() => setSort(key)}
                  style={{ padding: "9px 17px", borderRadius: 999, fontSize: 13, fontWeight: 950, cursor: "pointer", transition: "all .2s ease",
                    background: active ? "linear-gradient(135deg,#f472b6,#db2777)" : "#14141e",
                    color: active ? "#fff" : "#b6b6c8",
                    border: `1.5px solid ${active ? "#f472b6" : "#2a2a3c"}`,
                    boxShadow: active ? "0 12px 26px rgba(244,114,182,.42)" : "none" }}>{label}</button>
              );
            })}
          </div>
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(300px,1fr))", gap: 16, position: "relative" }}>
        {clients.map((c: any, i: number) => {
          const color = PALETTE[i % PALETTE.length];
          const rows = Array.from(c.byCur.entries()) as [string, any][];
          const totalBilledAll = rows.reduce((s, [, r]) => s + r.billed, 0);
          const totalPaidAll = rows.reduce((s, [, r]) => s + r.paid, 0);
          const pct = totalBilledAll > 0 && rows.length === 1 ? Math.round((totalPaidAll / totalBilledAll) * 100) : null;
          return (
            <div key={c.name} onMouseEnter={() => setHover(c.name)} onMouseLeave={() => setHover(null)}
              style={{ background: `linear-gradient(155deg, ${color}22, #0e0e16 55%)`, border: `1.5px solid ${color}${hover === c.name ? "99" : "4d"}`, borderRadius: 28, padding: 24, boxShadow: hover === c.name ? `0 30px 56px rgba(0,0,0,.52), 0 0 34px ${color}2e` : "0 22px 44px rgba(0,0,0,.42)", display: "grid", gap: 12, alignContent: "start", position: "relative", overflow: "hidden", transform: hover === c.name ? "translateY(-4px)" : "none", transition: "all .25s ease" }}>
              <div style={{ position: "absolute", top: -46, right: -30, width: 140, height: 140, borderRadius: "50%", background: `radial-gradient(circle, ${color}4d, transparent 70%)` }} />
              {i === 0 && sort === "most" && !q && map.size > 1 && (
                <span style={{ position: "absolute", top: 16, right: 16, fontSize: 22, filter: "drop-shadow(0 6px 12px rgba(255,200,55,.6))" }}>👑</span>
              )}
              <div style={{ display: "flex", alignItems: "center", gap: 14, position: "relative" }}>
                <span style={{ width: 56, height: 56, borderRadius: 19, display: "grid", placeItems: "center", fontWeight: 950, fontSize: 23, background: `linear-gradient(135deg, ${color}, ${color}88)`, color: "#14101c", boxShadow: `0 14px 30px ${color}55`, flexShrink: 0 }}>
                  {c.name.charAt(0).toUpperCase()}
                </span>
                <div style={{ minWidth: 0 }}>
                  <p style={{ margin: 0, fontSize: 18.5, fontWeight: 950, color: "#fff", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{c.name}</p>
                  <span style={{ display: "inline-block", marginTop: 5, background: color + "26", color, border: `1px solid ${color}66`, borderRadius: 999, padding: "3px 11px", fontSize: 11, fontWeight: 950 }}>🌍 {c.country}</span>
                </div>
              </div>

              {(c.email || c.whatsapp) && (
                <div style={{ display: "grid", gap: 4, position: "relative" }}>
                  {c.email && <a href={`mailto:${c.email}`} style={{ fontSize: 13, fontWeight: 700, color: "#c9c9d8", textDecoration: "none", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>✉️ {c.email}</a>}
                  {c.whatsapp && <a href={`https://wa.me/${String(c.whatsapp).replace(/[^0-9]/g, "")}`} target="_blank" rel="noreferrer" style={{ fontSize: 13, fontWeight: 700, color: "#c9c9d8", textDecoration: "none" }}>💬 {c.whatsapp}</a>}
                </div>
              )}

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, position: "relative" }}>
                <div style={{ background: "rgba(0,0,0,.3)", border: "1px solid #26263a", borderRadius: 16, padding: "11px 14px" }}>
                  <p style={{ margin: 0, fontSize: 10.5, fontWeight: 950, letterSpacing: 1, color: "#9a9aa8" }}>🧾 {x.totalInvoices.toUpperCase()}</p>
                  <p style={{ margin: "4px 0 0", fontSize: 24, fontWeight: 950, color: "#fff", lineHeight: 1 }}>{c.count}</p>
                </div>
                <div style={{ background: "rgba(0,0,0,.3)", border: `1px solid ${c.unpaid > 0 ? "rgba(251,113,133,.45)" : "rgba(52,211,153,.4)"}`, borderRadius: 16, padding: "11px 14px" }}>
                  <p style={{ margin: 0, fontSize: 10.5, fontWeight: 950, letterSpacing: 1, color: "#9a9aa8" }}>⏳ {x.unpaid.toUpperCase()}</p>
                  <p style={{ margin: "4px 0 0", fontSize: 24, fontWeight: 950, color: c.unpaid > 0 ? "#fb7185" : "#34d399", lineHeight: 1 }}>{c.unpaid}</p>
                </div>
              </div>

              <div style={{ display: "grid", gap: 9, position: "relative", background: "rgba(0,0,0,.3)", border: "1px solid #26263a", borderRadius: 16, padding: "13px 15px" }}>
                {rows.map(([cur, r]) => (
                  <div key={cur} style={{ display: "grid", gap: 3 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
                      <span style={{ fontSize: 12, fontWeight: 950, color }}>{CUR_FLAG[cur] || "💱"} {cur} • {x.outstanding}</span>
                      <b style={{ fontSize: 15.5, color: r.outstanding > 0 ? "#fb7185" : "#34d399" }}>{r.outstanding > 0 ? money(cur, r.outstanding) : x.settled}</b>
                    </div>
                    <p style={{ margin: 0, fontSize: 12, fontWeight: 700, color: "#9a9aa8" }}>
                      {x.billed}: {money(cur, r.billed)} • {x.paid}: <span style={{ color: "#34d399" }}>{money(cur, r.paid)}</span>
                    </p>
                  </div>
                ))}
                {pct !== null && (
                  <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 2 }}>
                    <div style={{ flex: 1, height: 9, borderRadius: 999, background: "#1c1c27", overflow: "hidden" }}>
                      <div style={{ width: `${pct}%`, height: "100%", borderRadius: 999, background: `repeating-linear-gradient(45deg, ${color} 0 9px, ${color}bb 9px 18px)`, transition: "width .7s ease" }} />
                    </div>
                    <span style={{ fontSize: 12.5, fontWeight: 950, color }}>{pct}%</span>
                  </div>
                )}
              </div>

              <button onClick={() => onSelectClient(c.name)}
                style={{ marginTop: 2, width: "100%", padding: "14px 20px", borderRadius: 999, fontWeight: 950, fontSize: 14.5, cursor: "pointer", background: `linear-gradient(135deg, ${color}, ${color}aa)`, color: "#14101c", border: "none", boxShadow: `0 14px 30px ${color}44`, position: "relative" }}>
                ➕ {t.create}
              </button>
            </div>
          );
        })}
      </div>

      {clients.length === 0 && (
        <div style={{ textAlign: "center", padding: "54px 24px", borderRadius: 28, border: "1.5px dashed rgba(244,114,182,.5)", background: "linear-gradient(155deg, rgba(244,114,182,.10), #101018)", position: "relative" }}>
          <p style={{ margin: 0, fontSize: 56 }}>{map.size === 0 ? "🤝" : "🔍"}</p>
          <p style={{ margin: "14px 0 0", fontSize: 19, fontWeight: 950, color: "#fff" }}>{map.size === 0 ? x.noClients : x.notFound}</p>
          <p style={{ margin: "7px auto 0", fontSize: 13.5, fontWeight: 650, color: "#9a9aa8", maxWidth: 380, lineHeight: 1.55 }}>{map.size === 0 ? x.emptyDesc : x.notFoundDesc}</p>
        </div>
      )}
    </div>
  );
}