"use client";

import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import Dashboard from "../components/Dashboard";
import CreateInvoice from "../components/CreateInvoice";
import InvoiceList from "../components/InvoiceList";
import Clients from "../components/Clients";
import Report from "../components/Report";
import { initialInvoices, text } from "../lib/data";
import { Invoice, Lang } from "../lib/types";

export default function Home() {
  const [lang, setLang] = useState<Lang>("en");
  const [page, setPage] = useState("dashboard");
  const [invoices, setInvoices] = useState<Invoice[]>(initialInvoices);
  const [selectedClient, setSelectedClient] = useState("");

  const t = text[lang];

  useEffect(() => {
    const saved = localStorage.getItem("invoiceku-global-v4");
    if (saved) setInvoices(JSON.parse(saved));
  }, []);

  useEffect(() => {
    localStorage.setItem("invoiceku-global-v4", JSON.stringify(invoices));
  }, [invoices]);

  return (
    <main style={{
      display: "grid",
      gridTemplateColumns: "270px 1fr",
      minHeight: "100vh",
    }}>
      <Sidebar
        page={page}
        setPage={setPage}
        lang={lang}
        setLang={setLang}
        t={t}
      />

      <section style={{
        padding: 24,
        display: "grid",
        gap: 20,
        alignContent: "start",
      }}>
        {page === "dashboard" && (
          <Dashboard invoices={invoices} t={t} setPage={setPage} />
        )}

        {page === "buat" && (
          <CreateInvoice
            t={t}
            defaultClient={selectedClient}
            onCreate={(invoice: Invoice) => {
              setInvoices([invoice, ...invoices]);
              setPage("invoice");
            }}
          />
        )}

        {page === "invoice" && (
          <InvoiceList
            invoices={invoices}
            setInvoices={setInvoices}
            t={t}
          />
        )}

        {page === "klien" && (
          <Clients
            invoices={invoices}
            t={t}
            onSelectClient={(name: string) => {
              setSelectedClient(name);
              setPage("buat");
            }}
          />
        )}

        {page === "laporan" && (
          <Report invoices={invoices} t={t} />
        )}
      </section>
    </main>
  );
}