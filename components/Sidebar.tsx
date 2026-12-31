"use client";

/* eslint-disable @typescript-eslint/no-explicit-any */
export default function Sidebar({ page, setPage, lang, setLang, t }: any) {
  const menus = [
    ["dashboard", t?.dashboard || "Dashboard"],
    ["buat", t?.create || "Create Invoice"],
    ["invoice", t?.invoices || "Invoices"],
    ["klien", t?.clients || "Clients"],
    ["laporan", t?.reports || "Reports"],
  ];

  return (
    <aside style={{ background: "#0c0c0e", borderRight: "1px solid #1f1f22", padding: 24, minHeight: "100vh", position: "sticky", top: 0 }}>
      <h1 style={{ margin: 0, fontSize: 28, fontWeight: 900, color: "#fff" }}>InvoiceKu</h1>
      <p style={{ margin: "8px 0 20px", fontSize: 14, fontWeight: 600, lineHeight: 1.5, color: "#d4d4d8" }}>
        Global Invoice for SMEs &amp; Freelancers
      </p>

      <div style={{ display: "flex", gap: 8, marginBottom: 24 }}>
        {(["id", "en"] as const).map((l) => (
          <button
            key={l}
            onClick={() => setLang(l)}
            style={{
              padding: "8px 18px", borderRadius: 12, fontSize: 14, fontWeight: 900, cursor: "pointer",
              background: lang === l ? "#18181b" : "transparent",
              color: lang === l ? "#fff" : "#a1a1aa",
              border: lang === l ? "2px solid #3f3f46" : "2px solid transparent",
            }}
          >
            {l.toUpperCase()}
          </button>
        ))}
      </div>

      <nav style={{ display: "grid", gap: 6 }}>
        {menus.map(([key, label]) => {
          const active = page === key;
          return (
            <button
              key={key}
              onClick={() => setPage(key)}
              style={{
                width: "100%", textAlign: "left", padding: "13px 16px", borderRadius: 16,
                fontSize: 15, fontWeight: 800, cursor: "pointer",
                background: active ? "#FFC837" : "transparent",
                color: active ? "#18181b" : "#a1a1aa",
                border: active ? "2px solid #FFC837" : "2px solid transparent",
              }}
            >
              {label}
            </button>
          );
        })}
      </nav>
    </aside>
  );
}