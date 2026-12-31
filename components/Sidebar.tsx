import { Lang } from "../lib/types";

type Props = {
  page: string;
  setPage: (page: string) => void;
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: any;
};

export default function Sidebar({ page, setPage, lang, setLang, t }: Props) {
  const menu = [
    { id: "dashboard", label: t.dashboard },
    { id: "buat", label: t.create },
    { id: "invoice", label: t.invoice },
    { id: "klien", label: t.client },
    { id: "laporan", label: t.report },
  ];

  return (
    <aside style={{ background: "#0b0b0f", color: "#fff", padding: 24 }}>
      <h1>InvoiceKu</h1>
      <p>{t.tagline}</p>

      <div style={{ display: "flex", gap: 8, margin: "18px 0" }}>
        <button
          className={lang === "id" ? "" : "secondary"}
          onClick={() => setLang("id")}
        >
          ID
        </button>
        <button
          className={lang === "en" ? "" : "secondary"}
          onClick={() => setLang("en")}
        >
          EN
        </button>
      </div>

      <div style={{ display: "grid", gap: 10 }}>
        {menu.map((m) => (
          <button
            key={m.id}
            onClick={() => setPage(m.id)}
            style={{
              textAlign: "left",
              opacity: page === m.id ? 1 : 0.72,
              outline: page === m.id ? "3px solid #fff" : "none",
            }}
          >
            {m.label}
          </button>
        ))}
      </div>
    </aside>
  );
}