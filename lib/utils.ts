import { Invoice } from "./types";

export function formatMoney(amount: number, currency: string) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: ["IDR", "JPY"].includes(currency) ? 0 : 2,
  }).format(amount);
}

export function getSubtotal(invoice: Invoice) {
  return invoice.items.reduce(
    (sum, item) => sum + item.qty * item.price,
    0
  );
}

export function getTotal(invoice: Invoice) {
  const afterDiscount = getSubtotal(invoice) - invoice.discount;
  const tax = (afterDiscount * invoice.taxRate) / 100;
  return afterDiscount + tax + invoice.shipping;
}

// FIX 2: status internal tetap "Lunas", tampilan ikut bahasa
export function statusLabel(status: string, t: any) {
  return status === "Lunas" ? t.paid : t.unpaidStatus;
}