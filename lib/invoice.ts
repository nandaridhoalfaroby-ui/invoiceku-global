/* eslint-disable @typescript-eslint/no-explicit-any */
/* Satu sumber data, satu nama field, dipakai semua halaman. */

export type Inv = any;

// Angka kotor dari data lama tidak boleh menyebar ke semua halaman.
const num = (v: unknown): number =>
  typeof v === "number" && Number.isFinite(v) && v > 0 ? v : 0;

const text = (v: unknown): string => (typeof v === "string" ? v : "");

export function totalOf(inv: Inv): number {
  const itemsTotal = Array.isArray(inv.items)
    ? inv.items.reduce(
        (s: number, it: any) =>
          s + num(it?.qty ?? it?.quantity ?? it?.jumlah ?? 1) *
              num(it?.price ?? it?.unitPrice ?? it?.harga),
        0
      )
    : 0;

  // Ada item, hitung dari item. Total tersimpan bisa basi.
  if (itemsTotal <= 0) {
    const stored = num(inv.total) || num(inv.totalAmount) || num(inv.grandTotal) || num(inv.amount);
    if (stored > 0) return stored;
  }

  const subtotal = itemsTotal > 0 ? itemsTotal : num(inv.subtotal);
  const discount = Math.min(num(inv.discount ?? inv.diskon), subtotal);
  const shipping = num(inv.shipping ?? inv.ongkir);
  const taxable = subtotal - discount;
  const taxRate = Math.min(num(inv.taxRate ?? inv.pajak), 100);
  const tax =
    typeof inv.taxAmount === "number"
      ? num(inv.taxAmount)
      : typeof inv.tax === "number"
        ? num(inv.tax)
        : taxable * (taxRate / 100);
  return taxable + tax + shipping;
}

export function paidOf(inv: Inv): number {
  if (typeof inv.paidAmount === "number") return num(inv.paidAmount);
  if (typeof inv.amountPaid === "number") return num(inv.amountPaid);
  if (typeof inv.paid === "number") return num(inv.paid);
  if (typeof inv.terbayar === "number") return num(inv.terbayar);
  if (Array.isArray(inv.payments))
    return inv.payments.reduce((s: number, p: any) => s + num(p?.amount ?? p?.jumlah), 0);
  if (inv.status === "paid" || inv.status === "lunas") return totalOf(inv);
  return 0;
}

export const remainingOf = (inv: Inv) => Math.max(totalOf(inv) - paidOf(inv), 0);

export function statusOf(inv: Inv): "paid" | "partial" | "unpaid" {
  const total = totalOf(inv), paid = paidOf(inv);
  if (total > 0 && paid >= total) return "paid";
  if (paid > 0) return "partial";
  return "unpaid";
}

export const clientOf = (inv: Inv): string =>
  text(inv.clientName) || text(inv.client?.name) || text(inv.client) ||
  text(inv.nama) || text(inv.klien) || "Client";

export const numberOf = (inv: Inv): string =>
  text(inv.number) || text(inv.invoiceNumber) || text(inv.id);

export const dueOf = (inv: Inv): string =>
  text(inv.dueDate) || text(inv.due) || text(inv.deadline) ||
  text(inv.jatuhTempo) || text(inv.tanggalJatuhTempo) || "-";

export const currencyOf = (inv: Inv): string => {
  const code = text(inv.currency) || text(inv.currencyCode);
  return /^[A-Z]{3}$/.test(code) ? code : "IDR";
};

export const paymentOf = (inv: Inv): string =>
  text(inv.paymentMethod) || text(inv.payment) || text(inv.metodePembayaran) || "-";

/* "PPN 11%" + rate 11 jangan jadi "PPN 11% 11%" */
export function taxLabelOf(inv: Inv): string {
  const name = text(inv.taxName) || text(inv.taxLabel) || "Tax";
  if (name.includes("%")) return name;
  const rate = num(inv.taxRate);
  return rate > 0 ? `${name} ${rate}%` : name;
}

export function money(currency: string, n: number): string {
  const safe = Number.isFinite(n) ? n : 0;
  const code = /^[A-Z]{3}$/.test(currency) ? currency : "IDR";
  try {
    return new Intl.NumberFormat(code === "IDR" ? "id-ID" : "en-US", {
      style: "currency",
      currency: code,
      minimumFractionDigits: code === "IDR" || code === "JPY" ? 0 : 2,
      maximumFractionDigits: code === "IDR" || code === "JPY" ? 0 : 2,
    }).format(safe);
  } catch {
    return `${code} ${safe.toLocaleString("en-US")}`;
  }
}

export function groupByCurrency(
  invoices: Inv[],
  pick: (inv: Inv) => number
): [string, number][] {
  const totals: Record<string, number> = {};
  for (const inv of invoices) {
    const value = pick(inv);
    if (value > 0) totals[currencyOf(inv)] = (totals[currencyOf(inv)] || 0) + value;
  }
  return Object.entries(totals).sort((a, b) => b[1] - a[1]);
}