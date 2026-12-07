/**
 * SORNIO W10 · Centralized Product Media Registry
 *
 * Replace files inside `public/product/captures/` and update this single file
 * when newer desktop builds or native installed Windows screenshots are ready.
 * No component or layout redesign is required.
 *
 * Current provenance:
 * Genuine headless-Chromium captures of the running `apps/desktop` React/Vite
 * application from `uddieee33-blip/Sornio` commit `6759709692af425c30ae346aef5cf72d16d2d2f4`
 * (draft PR #220, R27 Quiet Precision, branched from R26 `639f921235c3c12e8fd6e11cc3cadb1f6f42d23b`).
 * Captured with a synthetic in-memory Tauri IPC fixture and test data
 * ("Use test data only"). These are NOT native installed Windows screenshots.
 */

export const MEDIA_PROVENANCE = {
  repo: 'uddieee33-blip/Sornio',
  revision: 'R27 draft (PR #220)',
  commitSha: '6759709692af425c30ae346aef5cf72d16d2d2f4',
  shortSha: '67597096',
  baseSha: '639f921235c3c12e8fd6e11cc3cadb1f6f42d23b',
  captureMode: 'browser-synthetic-ipc',
  approvedForProduction: false,
  shortDisclosure:
    'Running desktop UI capture · Draft R27 (67597096) · Synthetic test data · Not a native Windows screenshot',
};

export const PRODUCT_SCREENS = [
  {
    id: 'overview',
    slot: 'overviewWorkspace',
    label: 'Overview',
    shortLabel: 'Overview',
    areaName: 'Your day, at a glance',
    mode: 'capture-preview',
    frame: 'window',
    theme: 'dark',
    src: '/product/captures/overview-dark.png',
    width: 1365,
    height: 1000,
    windowTitle: 'Sornio · Overview · Local workspace',
    summary:
      'Opens straight to the morning picture: catalog items, out-of-stock count, net sales today and customer receivables read from this PC, with one-click shortcuts to start a bill.',
    detailHint: 'Native workspace totals: catalog, out-of-stock, net sales (actual) and receivables.',
    focusZoom: { scale: 1.56, originX: '58%', originY: '57%' },
    alt: 'Sornio for Windows Overview workspace showing dark navigation rail, Sornio Preview Store card, Start a sale action, four metric tiles (Catalog 6, Out of stock 0, Net sales today ₹728.25, Customer receivables ₹0.00), and Quick actions.',
    replaceWith: 'Native installed Windows 11 capture of Overview with founder-approved dark theme and approved demo store data.',
  },
  {
    id: 'counter',
    slot: 'counterWorkspace',
    label: 'Billing counter',
    shortLabel: 'Counter',
    areaName: 'Fast counter checkout',
    mode: 'capture-preview',
    frame: 'window',
    theme: 'dark',
    src: '/product/captures/counter-dark.png',
    width: 1365,
    height: 1000,
    windowTitle: 'Sornio · Counter · Local cashier',
    summary:
      'Built for keyboard and barcode speed. Search items with F2, hold an unfinished bill with F8, check live shelf quantities beside every rate, and review totals before saving.',
    detailHint: 'Keyboard shortcuts, cash/credit summary and live shelf availability beside each unit rate.',
    focusZoom: { scale: 1.52, originX: '54%', originY: '72%' },
    alt: 'Sornio Counter checkout workspace showing keyboard shortcuts (F2 find item, F3 quantity, F4 review, F8 recover pending sale), Held bills, search box, and sample items with available stock and rupee rates.',
    replaceWith: 'Native installed Windows capture of Counter mid-bill with cart lines and GST summary visible.',
  },
  {
    id: 'split-payments',
    slot: 'splitPaymentWorkspace',
    label: 'Split payments',
    shortLabel: 'Split tender',
    areaName: 'Split cash, UPI, card and credit',
    mode: 'capture-preview',
    frame: 'paper',
    theme: 'light',
    src: '/product/captures/split-payment-light.png',
    width: 977,
    height: 517,
    windowTitle: 'Sornio · Allocate payment · Light theme capture',
    summary:
      'Allocate a single bill across cash, UPI, card and customer credit. UPI and card references are stored as unverified until you confirm them against your bank statement.',
    detailHint: 'Split ₹500 cash + ₹228.25 UPI (unverified reference) with card and customer credit fields alongside.',
    focusZoom: { scale: 1.38, originX: '52%', originY: '48%' },
    alt: 'Sornio Allocate payment panel (light theme capture) splitting ₹728.25 payable across ₹500 cash and ₹228.25 UPI with reference UPI-DEMO-4417, plus card and customer credit input fields and unverified digital payment notice.',
    replaceWith: 'Native installed Windows dark-theme capture of Allocate payment showing cash + UPI + customer credit on one bill.',
  },
  {
    id: 'inventory',
    slot: 'inventoryWorkspace',
    label: 'Inventory',
    shortLabel: 'Stock',
    areaName: 'Stock & reorder',
    mode: 'capture-preview',
    frame: 'window',
    theme: 'dark',
    src: '/product/captures/stock-dark.png',
    width: 1365,
    height: 1000,
    windowTitle: 'Sornio · Stock & reorder',
    summary:
      'Set reorder thresholds by selling unit, review what needs restocking before the supplier calls, adjust counted quantities, or import starter items in bulk via CSV.',
    detailHint: 'Reorder threshold filter by selling unit (pcs/kg) above counted stock adjustments.',
    focusZoom: { scale: 1.48, originX: '52%', originY: '49%' },
    alt: 'Sornio Stock & reorder screen displaying Plan the next delivery threshold controls by selling unit and the Items & stock catalog management section below.',
    replaceWith: 'Native installed Windows capture showing populated catalog table with low-stock threshold alerts.',
  },
  {
    id: 'closing',
    slot: 'closingWorkspace',
    label: 'Payments & closing',
    shortLabel: 'Closing',
    areaName: 'Daily drawer closing',
    mode: 'capture-preview',
    frame: 'window',
    theme: 'dark',
    src: '/product/captures/payments-closing-dark.png',
    width: 1365,
    height: 1000,
    windowTitle: 'Sornio · Payments & closing',
    summary:
      'Separates cash inside the drawer from digital payments still waiting for manual bank-statement matching. Close each cashier day cleanly on India Standard Time.',
    detailHint: 'Expected drawer cash separated cleanly from unverified and manually matched digital totals.',
    focusZoom: { scale: 1.46, originX: '52%', originY: '82%' },
    alt: 'Sornio Payments & closing screen showing cashier business date (IST), opening float ₹0.00, expected drawer cash ₹500.00, and digital recorded ₹228.25 separated into pending unverified, manually matched, and externally verified.',
    replaceWith: 'Native installed Windows capture of completed end-of-day close summary with counted drawer cash.',
  },
  {
    id: 'finance',
    slot: 'financeWorkspace',
    label: 'Finance & GST',
    shortLabel: 'Finance',
    areaName: 'Six-journal financial reports',
    mode: 'capture-preview',
    frame: 'window',
    theme: 'dark',
    src: '/product/captures/finance-dark.png',
    width: 1365,
    height: 1000,
    windowTitle: 'Sornio · Finance · Local journals',
    summary:
      'Profit & loss, expenses, cashbook, inventory value, payables, credit, reconciliation, GST summaries and exports — calculated directly from posted journals on your PC.',
    detailHint: 'Nine dedicated tabs reading from local journals: Overview, P&L, Expenses, Cashbook, Inventory, Payables, Reconciliation, GST and Export.',
    focusZoom: { scale: 1.54, originX: '56%', originY: '60%' },
    alt: 'Sornio Finance workspace showing tabs for Overview, Profit & loss, Expenses, Cashbook, Inventory value, Payables & credit, Reconciliation, GST, and Export with Asia/Kolkata date range selector.',
    replaceWith: 'Native installed Windows captures of populated Profit & loss and GST breakdown tabs.',
  },
];

export const SECONDARY_SCREENS = {
  customers: {
    id: 'customers',
    slot: 'customersWorkspace',
    label: 'Udhaar khata',
    mode: 'capture-preview',
    frame: 'window',
    theme: 'dark',
    src: '/product/captures/customers-dark.png',
    width: 1365,
    height: 1000,
    windowTitle: 'Sornio · Udhaar khata · Customer accounts',
    summary: 'Track credit limits, credit days, overdue balances and customer repayments backed directly by the receivables subledger.',
    alt: 'Sornio Udhaar khata customer accounts screen showing customer search, overdue filter, sample account Asha Kaur, and Create customer form.',
    replaceWith: 'Native installed Windows capture with populated credit balances and repayment statement.',
  },
  settings: {
    id: 'settings',
    slot: 'settingsWorkspace',
    label: 'Business & settings',
    mode: 'capture-preview',
    frame: 'window',
    theme: 'dark',
    src: '/product/captures/settings-dark.png',
    width: 1365,
    height: 1000,
    windowTitle: 'Sornio · Business & settings',
    summary: 'Configure shop profile, GST pricing defaults, payment options, languages, thermal printers, staff permissions, and encrypted backups.',
    alt: 'Sornio Business & settings screen organizing My business, Billing and taxes, Payments, Language and appearance, Printing and devices, Staff and permissions, Backup and security, and Advanced settings.',
    replaceWith: 'Native installed Windows capture after founder approves final R27+ desktop styling.',
  },
};

/**
 * Exact captures still required from the desktop team before commercial launch.
 * Shown honestly on /product and in delivery documentation.
 */
export const REQUIRED_PRODUCTION_CAPTURES = [
  'Native installed Windows 11 dark-mode Overview with live SQLCipher data (no synthetic IPC banner)',
  'Native dark-mode Counter screen with populated cart lines and live GST preview',
  'Native dark-mode Allocate payment panel showing cash + UPI + customer credit split on one bill',
  'Native GST settings & Finance → GST tab showing CGST, SGST, IGST and HSN breakdown',
  'Clean 80 mm / 58 mm saved receipt preview (dark and print modes) with the statutory disclaimer',
  'Encrypted backup export & preview-before-restore confirmation dialog on Windows',
  'Short 10–15 s recorded counter checkout clip on physical Windows hardware',
];

/** Preserved slot dictionary for quick lookup & regression inspection. */
export const productMedia = Object.fromEntries(
  [...PRODUCT_SCREENS, SECONDARY_SCREENS.customers, SECONDARY_SCREENS.settings].map((item) => [
    item.slot,
    item,
  ]),
);
