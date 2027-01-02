export type Item = {
  name: string;
  qty: number;
  price: number;
};

// Status tersimpan dari data lama. Status tampil tetap diturunkan
// dari nominal terbayar lewat statusOf di lib/invoice.ts.
export type InvoiceStatus = "Lunas" | "Belum Lunas" | "paid" | "partial" | "unpaid";

export type Invoice = {
  id: string;
  client: string;
  country: string;
  wa: string;
  email: string;
  currency: string;
  taxRate: number;
  taxName: string;
  status: InvoiceStatus;
  due: string;
  items: Item[];
  paid: number;
  discount: number;
  shipping: number;
  payment: string;

  // Bentuk field dari form Buat Invoice. Dua bentuk ini yang bikin
  // lib/invoice.ts butuh alias. Satukan suatu hari nanti.
  number?: string;
  whatsapp?: string;
  paymentMethod?: string;
  paidAmount?: number;
  dueDate?: string;
};

// Satu-satunya definisi bahasa yang dipakai. data.ts dan i18n.ts
// punya salinannya sendiri, hapus kalau sudah tidak ada yang impor.
export type Lang = "id" | "en";