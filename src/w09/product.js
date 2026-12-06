/**
 * SORNIO W09 · Verified product surface.
 *
 * Every string, method, status and number here is transcribed from the real
 * Sornio application repository (uddieee33-blip/Sornio), not invented for the
 * website. Source files are named beside each block so a reviewer can check.
 *
 * Where the product does not do something, that is recorded here too, because
 * the site must never claim a capability the software lacks.
 */

/* ---------------------------------------------------------------
   Billing — lib/models/billing.ts + components/billing/invoice-composer.tsx
   --------------------------------------------------------------- */

export const PAYMENT_METHODS = ['Cash', 'UPI', 'Card', 'Bank Transfer', 'Credit', 'Other'];

export const PAYMENT_STATUSES = ['paid', 'pending', 'partial', 'failed'];

export const RECEIPT_MODES = ['digital', 'physical', 'both'];

/** The cashier's own words, from the New bill screen. */
export const BILLING_COPY = {
  title: 'New bill',
  subtitle:
    'Add the customer and items, check the total, then save. Collect payment after the money arrives.',
  backLink: 'Bills & receipts',
  emptyCustomer: 'Walk-in customer',
};

/**
 * Money maths, ported faithfully from packages/local-store/src/billing.rs:
 * integer paise throughout, half-up rounding, no floating point in the money
 * path. The website uses the same rule so a figure shown here is a figure the
 * product would produce.
 */
export function lineTotalPaise(quantityMilli, unitPricePaise) {
  return Math.round((quantityMilli * unitPricePaise) / 1000);
}

export function taxTotalPaise(subtotalPaise, basisPoints) {
  return Math.round((subtotalPaise * basisPoints) / 10000);
}

const inr = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const inrWhole = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

/** Bills and receipts show paise; dashboards use whole rupees. */
export const formatBill = (paise) => inr.format(paise / 100);
export const formatRupees = (value) => inrWhole.format(value);

/**
 * A worked bill. Line items, quantities and rates are illustrative sample data
 * — the arithmetic and the tender rules are the product's own.
 */
export const sampleBill = (() => {
  const lines = [
    { name: 'Aashirvaad Atta 5kg', qty: 2, unitPaise: 27500, qtyMilli: 2000 },
    { name: 'Tata Tea Gold 500g', qty: 1, unitPaise: 31000, qtyMilli: 1000 },
    { name: 'Amul Taaza 1L', qty: 3, unitPaise: 7200, qtyMilli: 3000 },
  ].map((line) => ({
    ...line,
    totalPaise: lineTotalPaise(line.qtyMilli, line.unitPaise),
  }));
  const subtotalPaise = lines.reduce((sum, line) => sum + line.totalPaise, 0);
  // A single invoice-wide rate, exactly as PostInvoice.tax_basis_points works.
  const basisPoints = 500; // 5%
  const taxPaise = taxTotalPaise(subtotalPaise, basisPoints);
  return {
    number: 'S-000000000142',
    lines,
    subtotalPaise,
    taxPaise,
    basisPoints,
    totalPaise: subtotalPaise + taxPaise,
  };
})();

/* ---------------------------------------------------------------
   Owner cockpit — app/(console)/dashboard/page.tsx
   Metric names are real. Values are illustrative.
   --------------------------------------------------------------- */

export const COCKPIT = {
  eyebrow: 'Owner Cockpit',
  title: 'Business reality dashboard',
  badge: 'Real data only',
  metrics: [
    { label: 'Revenue', value: 184250, key: 'revenue' },
    { label: 'Gross Profit', value: 61200, key: 'gross' },
    { label: 'Operating Profit', value: 38400, key: 'operating' },
    { label: 'Cash Position', value: 96750, key: 'cash' },
  ],
  panels: ['Revenue vs Expenses', 'Expenses by category', 'What Changed Today?', 'Alerts'],
};

/** Verbatim example of the product's plain-language change summaries. */
export const COCKPIT_LINES = [
  'Cash position is ₹96,750 and inventory value is ₹1,42,300.',
  'Inventory decreased because sales consumed stock.',
  'Nothing needs attention right now.',
];

/* ---------------------------------------------------------------
   Capability surface — routes present in the application
   --------------------------------------------------------------- */

export const CAPABILITIES = [
  { name: 'Billing', detail: 'Bills, receipts, tenders and payment status per bill.' },
  { name: 'Inventory', detail: 'Stock levels and movements, valued in rupees.' },
  { name: 'Customers', detail: 'Customer accounts, balances and customer credit.' },
  { name: 'Expenses', detail: 'Day-to-day spend, categorised, feeding the cash ledger.' },
  { name: 'Cashflow', detail: 'Cash in and out, reconciled against bills.' },
  { name: 'Insights', detail: 'Revenue, gross profit, operating profit, cash position.' },
];

/* ---------------------------------------------------------------
   Platform and release truth — public/releases.json + product docs
   --------------------------------------------------------------- */

export const RELEASE = {
  status: 'pre-release',
  headline: 'In development',
  windows: 'Windows is the first planned release. No installer is published.',
  others: 'macOS, Android, iOS and iPadOS are future possibilities only.',
  pricing: 'No price has been announced.',
};

/* ---------------------------------------------------------------
   Honest boundaries — engineering docs, quoted in the site's own words
   --------------------------------------------------------------- */

export const BOUNDARIES = [
  {
    claim: 'GST',
    truth:
      'Receipts state plainly that GST tax-invoice compliance is not claimed. A single invoice-wide tax rate is computed; statutory GST invoicing still needs a chartered accountant’s sign-off on the format.',
    source: 'docs/gst-invoice-requirements.md',
  },
  {
    claim: 'Offline',
    truth:
      'An open session keeps working on this device and retries sync when the connection returns. A cold launch, or a screen never loaded before, still needs the host. The Windows build is not yet a fully offline product.',
    source: 'docs/windows-offline-architecture.md',
  },
  {
    claim: 'Split payment',
    truth:
      'Paying part cash and part customer credit on one bill is designed but not implemented. Today a bill carries one tender.',
    source: 'docs/design/cash-plus-credit-split.md',
  },
];
