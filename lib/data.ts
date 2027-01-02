import { Invoice } from "./types";

export type Country = {
  code: string;
  name: string;
  flag: string;
  color: string;
  currency: string;
  taxName: string;
  taxRate: number;
};

// Satu warna identitas. Field color dipertahankan biar pembacanya nggak pecah.
const ACCENT = "#FFC837";

export const countries: Country[] = [
  { code: "ID", name: "Indonesia", flag: "🇮🇩", color: ACCENT, currency: "IDR", taxName: "PPN 11%", taxRate: 11 },
  { code: "US", name: "United States", flag: "🇺🇸", color: ACCENT, currency: "USD", taxName: "Sales Tax 8%", taxRate: 8 },
  { code: "GB", name: "United Kingdom", flag: "🇬🇧", color: ACCENT, currency: "GBP", taxName: "VAT 20%", taxRate: 20 },
  { code: "EU", name: "Europe", flag: "🇪🇺", color: ACCENT, currency: "EUR", taxName: "VAT 21%", taxRate: 21 },
  { code: "SG", name: "Singapore", flag: "🇸🇬", color: ACCENT, currency: "SGD", taxName: "GST 9%", taxRate: 9 },
  { code: "MY", name: "Malaysia", flag: "🇲🇾", color: ACCENT, currency: "MYR", taxName: "SST 8%", taxRate: 8 },
  { code: "JP", name: "Japan", flag: "🇯🇵", color: ACCENT, currency: "JPY", taxName: "Consumption Tax 10%", taxRate: 10 },
  { code: "CN", name: "China", flag: "🇨🇳", color: ACCENT, currency: "CNY", taxName: "VAT 13%", taxRate: 13 },
  { code: "AU", name: "Australia", flag: "🇦🇺", color: ACCENT, currency: "AUD", taxName: "GST 10%", taxRate: 10 },
  { code: "IN", name: "India", flag: "🇮🇳", color: ACCENT, currency: "INR", taxName: "GST 18%", taxRate: 18 },
  { code: "AE", name: "UAE / Dubai", flag: "🇦🇪", color: ACCENT, currency: "AED", taxName: "VAT 5%", taxRate: 5 },
  { code: "XX", name: "Other / No Tax", flag: "🌍", color: ACCENT, currency: "USD", taxName: "No Tax 0%", taxRate: 0 },
];

export const countryByCode = (code: string): Country =>
  countries.find((c) => c.code === code) || countries[0];

export const countryByCurrency = (currency: string): Country | undefined =>
  countries.find((c) => c.currency === currency);

export const payments = [
  "Bank Transfer",
  "IBAN",
  "SWIFT Code",
  "Pay" + "Pal",
  "Wise",
  "Stripe",
  "QRIS",
  "Cash",
] as const;

export type Payment = (typeof payments)[number];

export const text = {
  id: {
    tagline: "Invoice Global untuk UMKM & Freelancer",
    dashboard: "Dashboard",
    create: "Buat Invoice",
    invoice: "Invoice",
    client: "Klien",
    report: "Laporan",
    totalPaid: "Total Lunas",
    totalInvoice: "Total Invoice",
    unpaid: "Belum Lunas",
    totalClient: "Total Klien",
    createTitle: "Buat Invoice Global",
    clientName: "Nama klien / perusahaan",
    save: "Simpan Invoice",
    paidBtn: "Tandai Lunas",
    unpaidBtn: "Tandai Belum Lunas",
    search: "Cari invoice / klien...",
    paid: "Lunas",
    unpaidStatus: "Belum Lunas",
    all: "Semua",
    shipping: "Pengiriman / Ongkir",
    discount: "Diskon",
    clientNameLabel: "Nama Klien",
    countryLabel: "Negara / Mata Uang / Pajak",
    paymentLabel: "Metode Pembayaran",
    itemName: "Nama Item",
    price: "Harga",
    items: "Item",
    outstanding: "Sisa Tagihan",
    totalBilled: "Total Tagihan per Mata Uang",
    paidRevenue: "Pendapatan Lunas",
    unpaidAmount: "Belum Dibayar",
    recent: "Invoice Terakhir",
    supported: "Negara Didukung",
    remaining: "Sisa",
    searchLabel: "Cari",
    statusLabel: "Status",
    detected: "Terdeteksi",
    detecting: "Mendeteksi negara kamu...",
    currency: "Mata Uang",
    tax: "Pajak",
    subtotal: "Subtotal",
    total: "Total",
    paymentVia: "Pembayaran via",
    delete: "Hapus",
    partial: "Bayar Sebagian",
    downloadPdf: "Download PDF",
    due: "Jatuh Tempo",
    downloadCsv: "Download CSV / Excel",
  },
  en: {
    tagline: "Global Invoice for SMEs & Freelancers",
    dashboard: "Dashboard",
    create: "Create Invoice",
    invoice: "Invoices",
    client: "Clients",
    report: "Reports",
    totalPaid: "Total Paid",
    totalInvoice: "Total Invoices",
    unpaid: "Unpaid",
    totalClient: "Total Clients",
    createTitle: "Create Global Invoice",
    clientName: "Client / company name",
    save: "Save Invoice",
    paidBtn: "Mark as Paid",
    unpaidBtn: "Mark as Unpaid",
    search: "Search invoice / client...",
    paid: "Paid",
    unpaidStatus: "Unpaid",
    all: "All",
    shipping: "Shipping",
    discount: "Discount",
    clientNameLabel: "Client Name",
    countryLabel: "Country / Currency / Tax",
    paymentLabel: "Payment Method",
    itemName: "Item Name",
    price: "Price",
    items: "Items",
    outstanding: "Outstanding",
    totalBilled: "Total Billed by Currency",
    paidRevenue: "Paid Revenue",
    unpaidAmount: "Unpaid Amount",
    recent: "Recent Invoices",
    supported: "Supported Countries",
    remaining: "Remaining",
    searchLabel: "Search",
    statusLabel: "Status",
    detected: "Detected",
    detecting: "Detecting your country...",
    currency: "Currency",
    tax: "Tax",
    subtotal: "Subtotal",
    total: "Total",
    paymentVia: "Payment via",
    delete: "Delete",
    partial: "Partial Payment",
    downloadPdf: "Download PDF",
    due: "Due",
    downloadCsv: "Download CSV / Excel",
  },
} as const;

export type Lang = keyof typeof text;

// Data contoh. Kontaknya sengaja palsu, jangan diganti nomor asli.
export const initialInvoices: Invoice[] = [
  {
    id: "INV-2027-001",
    client: "PT Maju Bersama",
    country: "Indonesia",
    wa: "6281200000000",
    email: "finance@example.com",
    currency: "IDR",
    taxRate: 11,
    taxName: "PPN 11%",
    status: "Belum Lunas",
    due: "2027-01-15",
    items: [{ name: "Website Company Profile", qty: 1, price: 5000000 }],
    paid: 2000000,
    discount: 0,
    shipping: 0,
    payment: "QRIS",
  },
  {
    id: "INV-2027-002",
    client: "Sarah Johnson LLC",
    country: "United States",
    wa: "12025550100",
    email: "sarah@example.com",
    currency: "USD",
    taxRate: 8,
    taxName: "Sales Tax 8%",
    status: "Lunas",
    due: "2027-01-10",
    items: [{ name: "Landing Page Design", qty: 1, price: 750 }],
    paid: 810,
    discount: 0,
    shipping: 0,
    payment: "Wise",
  },
  {
    id: "INV-2027-003",
    client: "Tanaka Studio",
    country: "Japan",
    wa: "819000000000",
    email: "hello@example.com",
    currency: "JPY",
    taxRate: 10,
    taxName: "Consumption Tax 10%",
    status: "Belum Lunas",
    due: "2027-01-20",
    items: [{ name: "UI Design", qty: 1, price: 120000 }],
    paid: 0,
    discount: 0,
    shipping: 0,
    payment: "Pay" + "Pal",
  },
];