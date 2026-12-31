"use client";

type InvoiceLike = {
  id: string;
  number?: string;
  clientName?: string;
  client?: string;
  currency: string;
  total: number;
  paidAmount?: number;
  payments?: { amount: number }[];
  status?: string;
  issueDate?: string;
  dueDate?: string;
};

function paidOf(inv: InvoiceLike): number {
  if (typeof inv.paidAmount === "number") return inv.paidAmount;
  if (inv.payments) return inv.payments.reduce((s, p) => s + p.amount, 0);
  return inv.status === "paid" ? inv.total : 0;
}

function formatMoney(currency: string, amount: number): string {
  try {
    return new Intl.NumberFormat(currency === "IDR" ? "id-ID" : "en-US", {
      style: "currency",
      currency,
      minimumFractionDigits: currency === "IDR" || currency === "JPY" ? 0 : 2,
      maximumFractionDigits: currency === "IDR" || currency === "JPY" ? 0 : 2,
    }).format(amount);
  } catch {
    return `${currency} ${amount.toLocaleString("en-US")}`;
  }
}

type Totals = Record<string, number>;

function groupByCurrency(invoices: InvoiceLike[], pick: (inv: InvoiceLike) => number): [string, number][] {
  const totals: Totals = {};
  for (const inv of invoices) {
    const value = pick(inv);
    if (value > 0) totals[inv.currency] = (totals[inv.currency] || 0) + value;
  }
  return Object.entries(totals).sort((a, b) => b[1] - a[1]);
}

function MoneyLines({ rows, emptyText, big }: { rows: [string, number][]; emptyText: string; big?: boolean }) {
  if (rows.length === 0) {
    return <p className="mt-2 text-2xl font-black text-zinc-500">{emptyText}</p>;
  }
  return (
    <div className="mt-2 space-y-1">
      {rows.map(([currency, amount], i) => (
        <div key={currency} className="flex items-baseline justify-between gap-3">
          <span className="rounded-md bg-[#FFC837]/15 px-1.5 py-0.5 text- font-black tracking-widest text-[#FFC837]">
            {currency}
          </span>
          <span className={`${big && i === 0 ? "text-2xl" : "text-lg"} font-black text-white`}>
            {formatMoney(currency, amount)}
          </span>
        </div>
      ))}
    </div>
  );
}

export default function Dashboard({ invoices }: { invoices: InvoiceLike[] }) {
  const paidRows = groupByCurrency(invoices, paidOf);
  const invoicedRows = groupByCurrency(invoices, (inv) => inv.total);
  const outstandingRows = groupByCurrency(invoices, (inv) => Math.max(inv.total - paidOf(inv), 0));

  const paidCount = invoices.filter((inv) => paidOf(inv) >= inv.total && inv.total > 0).length;
  const partialCount = invoices.filter((inv) => paidOf(inv) > 0 && paidOf(inv) < inv.total).length;
  const unpaidCount = invoices.filter((inv) => paidOf(inv) === 0).length;

  const recent = [...invoices].slice(-5).reverse();

  return (
    <div className="space-y-5">
      <div>
        <p className="text- font-black tracking-[0.25em] text-[#FFC837]">INVOICEKU GLOBAL</p>
        <h1 className="mt-1 text-3xl font-black text-white">Dashboard</h1>
        <p className="mt-1 text-sm font-medium text-zinc-400">
          {invoices.length} invoices • {paidCount} paid • {partialCount} partial • {unpaidCount} unpaid
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded- border-2 border-[#FFC837]/40 bg-zinc-900 p-5 shadow-xl">
          <p className="text- font-black tracking-widest text-zinc-400">💰 TOTAL PAID</p>
          <MoneyLines rows={paidRows} emptyText="No payments yet" big />
          <p className="mt-3 text-xs font-bold text-zinc-500">Grouped by currency, nothing mixed.</p>
        </div>

        <div className="rounded- border-2 border-zinc-800 bg-zinc-900 p-5 shadow-xl">
          <p className="text- font-black tracking-widest text-zinc-400">🧾 TOTAL INVOICED</p>
          <MoneyLines rows={invoicedRows} emptyText="No invoices yet" big />
          <p className="mt-3 text-xs font-bold text-zinc-500">All invoices ever created.</p>
        </div>

        <div className="rounded- border-2 border-zinc-800 bg-zinc-900 p-5 shadow-xl">
          <p className="text- font-black tracking-widest text-zinc-400">⏳ OUTSTANDING</p>
          <MoneyLines rows={outstandingRows} emptyText="All settled 🎉" big />
          <p className="mt-3 text-xs font-bold text-zinc-500">Still waiting to be paid.</p>
        </div>
      </div>

      <div className="rounded- border-2 border-zinc-800 bg-zinc-900 p-5 shadow-xl">
        <div className="flex items-center justify-between">
          <h2 className="font-black text-white">Recent Invoices</h2>
          <span className="rounded-full bg-[#FFC837] px-3 py-1 text- font-black text-zinc-900">
            {invoices.length} total
          </span>
        </div>
        <div className="mt-4 space-y-2">
          {recent.map((inv) => {
            const paid = paidOf(inv);
            const status = paid >= inv.total && inv.total > 0 ? "PAID" : paid > 0 ? "PARTIAL" : "UNPAID";
            return (
              <div key={inv.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-zinc-950 px-4 py-3">
                <div>
                  <p className="text-sm font-black text-white">{inv.clientName || inv.client || "Client"}</p>
                  <p className="text-xs font-bold text-zinc-500">
                    {inv.number || inv.id} • {inv.currency}
                    {paid > 0 && paid < inv.total ? ` • paid ${formatMoney(inv.currency, paid)}` : ""}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-black text-white">{formatMoney(inv.currency, inv.total)}</span>
                  <span className={`rounded-full px-2.5 py-1 text- font-black ${
                    status === "PAID" ? "bg-emerald-400 text-zinc-900"
                    : status === "PARTIAL" ? "bg-[#FFC837] text-zinc-900"
                    : "bg-zinc-800 text-zinc-300"
                  }`}>
                    {status}
                  </span>
                </div>
              </div>
            );
          })}
          {recent.length === 0 && (
            <p className="py-6 text-center text-sm font-bold text-zinc-500">No invoices yet. Create your first one.</p>
          )}
        </div>
      </div>
    </div>
  );
}