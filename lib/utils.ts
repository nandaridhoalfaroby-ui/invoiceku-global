import { Invoice } from "./types";
import { money, totalOf } from "./invoice";

/* eslint-disable @typescript-eslint/no-explicit-any */

// Delegasi ke lib/invoice.ts. Jangan tambah aturan hitung di sini,
// nanti angkanya beda antar halaman lagi.

export function formatMoney(amount: number, currency: string) {
  return money(currency, amount);
}

export function getSubtotal(invoice: Invoice) {
  return (invoice.items ?? []).reduce(
    (sum, item) =>
      sum +
      (Number.isFinite(item.qty) && item.qty > 0 ? item.qty : 0) *
        (Number.isFinite(item.price) && item.price > 0 ? item.price : 0),
    0
  );
}

export function getTotal(invoice: Invoice) {
  return totalOf(invoice);
}

// Status internal tetap "Lunas", tampilan ikut bahasa.
// Sebagian jangan jatuh jadi "Belum Lunas".
export function statusLabel(status: string, t: any) {
  if (status === "Lunas" || status === "paid") return t.paid;
  if (status === "Sebagian" || status === "partial") return t.partial ?? t.unpaidStatus;
  return t.unpaidStatus;
}