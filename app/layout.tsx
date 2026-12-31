import "./globals.css";
import type { Metadata, Viewport } from "next";

export const metadata: Metadata = {
  title: "InvoiceKu Global — Buat Invoice Multi Mata Uang",
  description:
    "Buat invoice global untuk UMKM dan freelancer: 7 negara, 7 mata uang, pajak otomatis PPN GST VAT, kirim via WhatsApp dan email.",
  keywords: ["invoice", "buat invoice", "invoice online", "UMKM", "freelancer", "InvoiceKu"],
  authors: [{ name: "Nanda Ridho Alfa Roby" }],
  openGraph: {
    title: "InvoiceKu Global — Buat Invoice Multi Mata Uang",
    description:
      "Invoice 7 negara, 7 mata uang, pajak otomatis. Buat UMKM dan freelancer.",
    siteName: "InvoiceKu Global",
    locale: "id_ID",
    alternateLocale: ["en_US"],
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "InvoiceKu Global",
    description: "Buat invoice multi mata uang untuk UMKM dan freelancer.",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#08080d",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}