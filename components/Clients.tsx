"use client";
import { useState } from "react";
import { totalOf, paidOf, remainingOf, clientOf, currencyOf, money } from "../lib/invoice";
import { ui, UiLang } from "../lib/i18n";

/* eslint-disable @typescript-eslint/no-explicit-any */
const extra = {
  id: { totalInvoices: "Total Invoice", unpaid: "Belum Lunas", outstanding: "Sisa Tagihan", noClients: "Belum ada klien", subtitle: "Semua klien dari invoice-mu, otomatis terkumpul di sini.", searchPh: "Cari nama klien atau email...", clientsWord: "klien", countriesWord: "negara", sortMost: "Paling Sering", sortName: "Nama A-Z", sortUnpaid: "Paling Nunggak", billed: "Total Ditagih", paid: "Terbayar", settled: "Lunas", emptyDesc: "Buat invoice pertama, kliennya otomatis muncul di sini.", notFound: "Klien tidak ditemukan", notFoundDesc: "Coba kata pencarian lain." },
  en: { totalInvoices: "Total Invoices", unpaid: "Unpaid", outstanding: "Outstanding", noClients: "No clients yet", subtitle: "Every client from your invoices, collected here automatically.", searchPh: "Search client name or email...", clientsWord: "clients", countriesWord: "countries", sortMost: "Most Frequent", sortName: "Name A-Z", sortUnpaid: "Most Unpaid", billed: "Total Billed", paid: "Paid", settled: "Settled", emptyDesc: "Create your first invoice and the client appears here automatically.", notFound: "No client found", notFoundDesc: "Try a different search." },
} as const;
const CUR_FLAG: Record<string, string> = { IDR: "🇮🇩", USD: "🇺🇸", JPY: "🇯🇵", SGD: "🇸🇬", MYR: "🇲🇾", GBP: "🇬🇧", AUD: "🇦🇺" };
const SPRING = "cubic-bezier(0.32,0.72,0,1)";
const ACCENT = "#FFC837";
const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

export default function Clients({ invoices, lang, onSelectClient }: any) {
  const t = ui[(lang as UiLang) || "en"] || ui.en;
  const x = extra[(lang as UiLang) || "en"] || extra.en;
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("most");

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
  const q = search.trim().toLowerCase();
  if (q) clients = clients.filter((c) => c.name.toLowerCase().includes(q) || (c.email || "").toLowerCase().includes(q));
  clients.sort((a, b) => sort === "name" ? a.name.localeCompare(b.name) : sort === "unpaid" ? b.unpaid - a.unpaid || b.count - a.count : b.count - a.count);

  const sorts: [string, string][] = [["most", `🔥 ${x.sortMost}`], ["unpaid", `⏳ ${x.sortUnpaid}`], ["name", `🔤 ${x.sortName}`]];
  const sortIndex = sorts.findIndex(([k]) => k === sort);

  return (
    <div style={{ display: "grid", gap: 18, position: "relative" }}>
      <style>{`
        .cl-avatar{transition:transform .38s ${SPRING}}
        @media(hover:hover){.cl-card:hover .cl-avatar{transform:rotate(-6deg) scale(1.07)}}
        .cl-link{transition:color .2s ease,transform .2s ${SPRING};display:inline-block}
        @media(hover:hover){.cl-link:hover{color:#fff!important;transform:translateX(3px)}}
        @keyframes cl-bar{from{width:0}}
        .cl-bar{animation:cl-bar .9s ${SPRING} both}
      `}</style>

      <div style={{ position: "absolute", top: -80, right: -40, width: 500, height: 360, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,200,55,.14), transparent 70%)", pointerEvents: "none" }} />

      <div className="ik-rise" style={{ position: "relative", display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 16, flexWrap: "wrap" }}>
        <div>
          <span style={{ fontSize: 11, fontWeight: 800, letterSpacing: 2.5, color: ACCENT }}>INVOICEKU • CLIENTS</span>
          <h2 style={{ margin: "6px 0 0", fontSize: 40, fontWeight: 800, letterSpacing: -1.2, color: "#fff", lineHeight: 1 }}>👥 {t.clients}</h2>
          <p style={{ margin: "10px 0 0", fontSize: 14.5, fontWeight: 650, color: "#b6b6c8" }}>{x.subtitle}</p>
        </div>
        <div style={{ display: "flex", gap: 9 }}>
          <span className="ik-pop" style={{ background: "rgba(255,200,55,.12)", color: ACCENT, border: "1px solid rgba(255,200,55,.45)", borderRadius: 999, padding: "8px 16px", fontSize: 13, fontWeight: 800 }}>👥 {map.size} {x.clientsWord}</span>
          <span className="ik-pop" style={{ animationDelay: "70ms", background: "#14141e", color: "#b6b6c8", border: "1px solid #2a2a3c", borderRadius: 999, padding: "8px 16px", fontSize: 13, fontWeight: 800 }}>🌍 {countryCount} {x.countriesWord}</span>
        </div>
      </div>

      {map.size > 0 && (
        <div className="ik-rise" style={{ animationDelay: "60ms", position: "relative", display: "grid", gap: 13, borderRadius: 24, padding: 18, background: "linear-gradient(150deg, rgba(255,200,55,.07), #101018 58%)", border: "1px solid rgba(255,200,55,.28)", boxShadow: "0 20px 40px rgba(0,0,0,.4)" }}>
          <div style={{ position: "relative" }}>
            <span style={{ position: "absolute", left: 16, top: "50%", transform: "translateY(-50%)", fontSize: 17, pointerEvents: "none" }}>🔍</span>
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={x.searchPh}
              style={{ width: "100%", boxSizing: "border-box", background: "#0b0b12", color: "#fff", border: "1.5px solid #2e2e42", borderRadius: 16, padding: "14px 46px", fontWeight: 650, fontSize: 14.5, outline: "none" }} />
            {search && (
              <button onClick={() => setSearch("")} className="ik-pop" aria-label="Clear"
                style={{ position: "absolute", right: 10, top: "50%", marginTop: -15, width: 30, height: 30, borderRadius: 99, border: "none", cursor: "pointer", background: "#23232f", color: "#fff", fontWeight: 800 }}>✕</button>
            )}
          </div>

          <div style={{ position: "relative", display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 4, background: "#0b0b12", border: "1px solid #2a2a3c", borderRadius: 999, padding: 4, maxWidth: 560 }}>
            <span aria-hidden style={{
              position: "absolute", top: 4, bottom: 4, left: 4, width: "calc((100% - 16px) / 3)", borderRadius: 999,
              background: "linear-gradient(135deg,#FFC837,#f97316)",
              boxShadow: "0 12px 26px rgba(249,115,22,.38), inset 0 1px 0 rgba(255,255,255,.25)",
              transform: `translateX(calc(${sortIndex} * (100% + 4px)))`,
              transition: `transform .45s ${SPRING}`,
            }} />
            {sorts.map(([key, label]) => (
              <button key={key} onClick={() => setSort(key)}
                style={{ position: "relative", zIndex: 1, padding: "9px 8px", borderRadius: 999, fontSize: 12.5, fontWeight: 800, cursor: "pointer", background: "transparent", border: "none", color: sort === key ? "#18181b" : "#b6b6c8", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                {label}
              </button>
            ))}
          </div>
        </div>
      )}

      <div key={sort + q} className="ik-stagger" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(300px,1fr))", gap: 16, position: "relative" }}>
        {clients.map((c: any, i: number) => {
          const rows = Array.from(c.byCur.entries()) as [string, any][];
          const totalBilledAll = rows.reduce((s, [, r]) => s + r.billed, 0);
          const totalPaidAll = rows.reduce((s, [, r]) => s + r.paid, 0);
          const pct = totalBilledAll > 0 && rows.length === 1 ? Math.min(100, Math.round((totalPaidAll / totalBilledAll) * 100)) : null;
          const waDigits = String(c.whatsapp || "").replace(/[^0-9]/g, "");
          return (
            <div key={c.name} className="ik-card cl-card"
              style={{ ["--i" as any]: Math.min(i, 8), background: "linear-gradient(155deg, rgba(255,200,55,.06), #0e0e16 55%)", border: "1px solid rgba(255,200,55,.25)", borderRadius: 28, padding: 24, boxShadow: "0 22px 44px rgba(0,0,0,.42)", display: "grid", gap: 12, alignContent: "start", position: "relative", overflow: "hidden" }}>
              {i === 0 && sort === "most" && !q && map.size > 1 && (
                <span style={{ position: "absolute", top: 16, right: 16, fontSize: 20 }}>👑</span>
              )}

              <div style={{ display: "flex", alignItems: "center", gap: 14, position: "relative" }}>
                <span className="cl-avatar" style={{ width: 56, height: 56, borderRadius: 19, display: "grid", placeItems: "center", fontWeight: 800, fontSize: 23, background: "#1a1a28", color: ACCENT, border: "1px solid rgba(255,200,55,.4)", flexShrink: 0 }}>
                  {c.name.charAt(0).toUpperCase()}
                </span>
                <div style={{ minWidth: 0 }}>
                  <p style={{ margin: 0, fontSize: 18.5, fontWeight: 800, color: "#fff", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{c.name}</p>
                  <span style={{ display: "inline-block", marginTop: 5, background: "#14141e", color: "#b6b6c8", border: "1px solid #2a2a3c", borderRadius: 999, padding: "3px 11px", fontSize: 11, fontWeight: 800 }}>🌍 {c.country}</span>
                </div>
              </div>

              {(c.email || c.whatsapp) && (
                <div style={{ display: "grid", gap: 4, position: "relative" }}>
                  {c.email && (isEmail(c.email)
                    ? <a className="cl-link" href={`mailto:${c.email}`} style={{ fontSize: 13, fontWeight: 700, color: "#c9c9d8", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>✉ {c.email}</a>
                    : <span style={{ fontSize: 13, fontWeight: 700, color: "#c9c9d8" }}>✉ {c.email}</span>)}
                  {c.whatsapp && waDigits.length >= 8 && (
                    <a className="cl-link" href={`https://wa.me/${waDigits}`} target="_blank" rel="noopener noreferrer" style={{ fontSize: 13, fontWeight: 700, color: "#c9c9d8" }}>💬 {c.whatsapp}</a>
                  )}
                </div>
              )}

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, position: "relative" }}>
                <div style={{ background: "rgba(0,0,0,.3)", border: "1px solid #26263a", borderRadius: 16, padding: "11px 14px" }}>
                  <p style={{ margin: 0, fontSize: 10.5, fontWeight: 800, letterSpacing: 1, color: "#9a9aa8" }}>🧾 {x.totalInvoices.toUpperCase()}</p>
                  <p style={{ margin: "4px 0 0", fontSize: 24, fontWeight: 800, color: "#fff", lineHeight: 1 }}>{c.count}</p>
                </div>
                <div style={{ background: "rgba(0,0,0,.3)", border: `1px solid ${c.unpaid > 0 ? "rgba(251,113,133,.45)" : "rgba(52,211,153,.4)"}`, borderRadius: 16, padding: "11px 14px" }}>
                  <p style={{ margin: 0, fontSize: 10.5, fontWeight: 800, letterSpacing: 1, color: "#9a9aa8" }}>⏳ {x.unpaid.toUpperCase()}</p>
                  <p style={{ margin: "4px 0 0", fontSize: 24, fontWeight: 800, color: c.unpaid > 0 ? "#fb7185" : "#34d399", lineHeight: 1 }}>
                    {c.unpaid > 0 && <span className="ik-dot" style={{ display: "inline-block", width: 8, height: 8, borderRadius: 99, background: "#fb7185", marginRight: 8, verticalAlign: "middle" }} />}
                    {c.unpaid}
                  </p>
                </div>
              </div>

              <div style={{ display: "grid", gap: 9, position: "relative", background: "rgba(0,0,0,.3)", border: "1px solid #26263a", borderRadius: 16, padding: "13px 15px" }}>
                {rows.map(([cur, r]) => (
                  <div key={cur} style={{ display: "grid", gap: 3 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
                      <span style={{ fontSize: 12, fontWeight: 800, color: "#b6b6c8" }}>{CUR_FLAG[cur] || "💱"} {cur} • {x.outstanding}</span>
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
                      <div className="cl-bar" style={{ width: `${pct}%`, height: "100%", borderRadius: 999, background: "#34d399" }} />
                    </div>
                    <span style={{ fontSize: 12.5, fontWeight: 800, color: "#34d399", minWidth: 38, textAlign: "right" }}>{pct}%</span>
                  </div>
                )}
              </div>

              <button onClick={() => onSelectClient(c.name)}
                style={{ marginTop: 2, width: "100%", padding: "14px 20px", borderRadius: 999, fontWeight: 800, fontSize: 14.5, cursor: "pointer", background: "linear-gradient(135deg,#FFC837,#f97316)", color: "#18181b", border: "none", boxShadow: "0 14px 30px rgba(249,115,22,.35)", position: "relative" }}>
                ➕ {t.create}
              </button>
            </div>
          );
        })}
      </div>

      {clients.length === 0 && (
        <div className="ik-pop" style={{ textAlign: "center", padding: "54px 24px", borderRadius: 28, border: "1.5px dashed rgba(255,200,55,.45)", background: "linear-gradient(155deg, rgba(255,200,55,.07), #101018)", position: "relative" }}>
          <p className="ik-floaty" style={{ margin: 0, fontSize: 56, display: "inline-block" }}>{map.size === 0 ? "🤝" : "🔍"}</p>
          <p style={{ margin: "14px 0 0", fontSize: 19, fontWeight: 800, color: "#fff" }}>{map.size === 0 ? x.noClients : x.notFound}</p>
          <p style={{ margin: "7px auto 0", fontSize: 13.5, fontWeight: 650, color: "#9a9aa8", maxWidth: 380, lineHeight: 1.55 }}>{map.size === 0 ? x.emptyDesc : x.notFoundDesc}</p>
          {search && (
            <button onClick={() => setSearch("")} style={{ marginTop: 18, padding: "11px 22px", borderRadius: 999, border: "1px solid rgba(255,200,55,.5)", background: "rgba(255,200,55,.1)", color: ACCENT, fontWeight: 800, cursor: "pointer" }}>
              ✕ {search}
            </button>
          )}
        </div>
      )}
    </div>
  );
}