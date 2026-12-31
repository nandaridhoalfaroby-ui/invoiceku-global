/* eslint-disable @typescript-eslint/no-explicit-any */
/* Satu sumber data, satu nama field, dipakai semua halaman. */

export type Inv = any;

export function totalOf(inv: Inv): number {
  if (typeof inv.total === "number" && inv.total > 0) return inv.total;
  if (typeof inv.totalAmount === "number" && inv.totalAmount > 0) return inv.totalAmount;
  if (typeof inv.grandTotal === "number" && inv.grandTotal > 0) return inv.grandTotal;
  if (typeof inv.amount === "number" && inv.amount > 0) return inv.amount;

  const itemsTotal = Array.isArray(inv.items)
    ? inv.items.reduce(
        (s: number, it: any) =>
          s + (it.qty ?? it.quantity ?? it.jumlah ?? 1) *
              (it.price ?? it.unitPrice ?? it.harga ?? 0),
        0
      )
    : 0;
  const subtotal = typeof inv.subtotal === "number" && inv.subtotal > 0 ? inv.subtotal : itemsTotal;
  const discount = inv.discount ?? inv.diskon ?? 0;
  const shipping = inv.shipping ?? inv.ongkir ?? 0;
  const taxable = Math.max(subtotal - discount, 0);
  const tax =
    typeof inv.taxAmount === "number"
      ? inv.taxAmount
      : typeof inv.tax === "number"
        ? inv.tax
        : taxable * ((inv.taxRate ?? inv.pajak ?? 0) / 100);
  return taxable + tax + shipping;
}

export function paidOf(inv: Inv): number {
  if (typeof inv.paidAmount === "number") return inv.paidAmount;
  if (typeof inv.amountPaid === "number") return inv.amountPaid;
  if (typeof inv.paid === "number") return inv.paid;
  if (typeof inv.terbayar === "number") return inv.terbayar;
  if (Array.isArray(inv.payments))
    return inv.payments.reduce((s: number, p: any) => s + (p.amount ?? p.jumlah ?? 0), 0);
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
  inv.clientName || inv.client?.name || inv.client || inv.nama || inv.klien || "Client";

export const numberOf = (inv: Inv): string =>
  inv.number || inv.invoiceNumber || inv.id || "";

export const dueOf = (inv: Inv): string =>
  inv.dueDate || inv.due || inv.deadline || inv.jatuhTempo || inv.tanggalJatuhTempo || "-";

export const currencyOf = (inv: Inv): string => inv.currency || inv.currencyCode || "IDR";

export const paymentOf = (inv: Inv): string =>
  inv.paymentMethod || inv.payment || inv.metodePembayaran || "-";

/* "PPN 11%" + rate 11 jangan jadi "PPN 11% 11%" */
export function taxLabelOf(inv: Inv): string {
  const name = inv.taxName || inv.taxLabel || "Tax";
  if (name.includes("%")) return name;
  return inv.taxRate != null ? `${name} ${inv.taxRate}%` : name;
}

export function money(currency: string, n: number): string {
  try {
    return new Intl.NumberFormat(currency === "IDR" ? "id-ID" : "en-US", {
      style: "currency",
      currency,
      minimumFractionDigits: currency === "IDR" || currency === "JPY" ? 0 : 2,
      maximumFractionDigits: currency === "IDR" || currency === "JPY" ? 0 : 2,
    }).format(n);
  } catch {
    return `${currency} ${n.toLocaleString("en-US")}`;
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