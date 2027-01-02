import "./globals.css";
import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://invoiceku-global.vercel.app"),
  title: {
    default: "InvoiceKu Global — Buat Invoice Multi Mata Uang",
    template: "%s | InvoiceKu Global",
  },
  description:
    "Buat invoice buat klien di 7 negara, pajaknya kehitung sendiri. Kirim lewat WhatsApp atau email, beres.",
  keywords: ["invoice", "buat invoice", "invoice online", "UMKM", "freelancer", "InvoiceKu"],
  authors: [{ name: "Nanda Ridho Alfa Roby" }],
  creator: "Nanda Ridho Alfa Roby",
  applicationName: "InvoiceKu Global",
  category: "finance",
  referrer: "strict-origin-when-cross-origin",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "id_ID",
    alternateLocale: ["en_US"],
    url: "/",
    siteName: "InvoiceKu Global",
    title: "InvoiceKu Global — Buat Invoice Multi Mata Uang",
    description:
      "Buat invoice buat klien di 7 negara, pajaknya kehitung sendiri. Kirim lewat WhatsApp atau email, beres.",
  },
  twitter: {
    card: "summary",
    title: "InvoiceKu Global — Buat Invoice Multi Mata Uang",
    description:
      "Buat invoice buat klien di 7 negara, pajaknya kehitung sendiri. Kirim lewat WhatsApp atau email, beres.",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#08080d",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id" className={jakarta.variable}>
      <body>{children}</body>
    </html>
  );
}