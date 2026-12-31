import "./globals.css";

export const metadata = {
  title: "InvoiceKu Global",
  description: "Global invoice for UMKM & Freelancers",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}