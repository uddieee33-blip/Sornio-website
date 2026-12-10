/**
 * SORNIO W10 · Evidence-backed product capability registry & arithmetic helpers.
 *
 * Audited live against `uddieee33-blip/Sornio` on 2026-12-06.
 * Never confuse engineering verification with physical bench qualification,
 * statutory tax-invoice certification, or general public release.
 */

export const PRODUCT_LINEAGE = {
  repo: 'uddieee33-blip/Sornio',
  repoUrl: 'https://github.com/uddieee33-blip/Sornio',
  auditedOn: '2026-12-06',
  main: {
    label: 'Latest merged main (R24 hardening, PR #217)',
    sha: '6f655490c2d41aeb4e361d4e6ddccf94824c20b9',
    shortSha: '6f655490',
    pr: 217,
    mergedAt: '2026-12-05',
    windowsRunId: '47526798006',
    windowsRunSha: '4f54511a47892769184d096b3e2dd143afd1efb8',
    windowsRunUrl: 'https://github.com/uddieee33-blip/Sornio/actions/runs/47526798006',
  },
  references: [
    {
      label: 'PR #215 (R17 checkout review & native finance)',
      sha: '1554ffffbc1f5fd1d3ddefe0dcb3e82d9201024a',
      shortSha: '1554ffff',
      state: 'Merged',
      note: 'Windows installed-app run 47414458722 passed; earlier R23 run 47376467086 (c33eed11) passed all 3 jobs.',
      runUrl: 'https://github.com/uddieee33-blip/Sornio/actions/runs/47376467086',
    },
    {
      label: 'PR #219 (R25 consolidation)',
      sha: 'f18d11e754cd1909879cef88772ee5cab6883b61',
      shortSha: 'f18d11e7',
      state: 'Open PR',
      note: 'Sidecar UI preferences (23 language codes, unlock theme preservation) and reconciled GST breakdown.',
      runUrl: 'https://github.com/uddieee33-blip/Sornio/pull/219',
    },
    {
      label: 'R26 desktop candidate',
      sha: '639f921235c3c12e8fd6e11cc3cadb1f6f42d23b',
      shortSha: '639f9212',
      state: 'Branch candidate',
      note: 'Overview-first desktop layout with archived browser review captures; CI passed (47625173390), Windows job failed (47625173424).',
      runUrl: 'https://github.com/uddieee33-blip/Sornio/commit/639f921235c3c12e8fd6e11cc3cadb1f6f42d23b',
    },
    {
      label: 'PR #220 (R27 Quiet Precision desktop)',
      sha: '6759709692af425c30ae346aef5cf72d16d2d2f4',
      shortSha: '67597096',
      state: 'Open draft PR',
      note: 'Source of the running desktop browser screenshots shown on this site. Built on R26; CI and bounded browser checks passed, Windows workflow queued at audit time.',
      runUrl: 'https://github.com/uddieee33-blip/Sornio/pull/220',
    },
  ],
  publicReleasesCount: 0,
  schemaVersion: 27,
  appVersion: '0.4.0 (engineering review)',
  sqlcipherVersion: 'SQLCipher 4.20.0 / SQLite 3.54.1',
};

export const STATUS_TIERS = {
  installed_windows_verified: {
    id: 'installed_windows_verified',
    label: 'Installed Windows verified',
    shortLabel: 'Windows CI verified',
    description: 'Compiled and exercised inside the installed Windows review app on automated CI runners.',
  },
  technically_verified: {
    id: 'technically_verified',
    label: 'Technically verified',
    shortLabel: 'Technically verified',
    description: 'Covered by native Rust unit/integration suites or non-Windows CI workflows.',
  },
  implemented: {
    id: 'implemented',
    label: 'Implemented',
    shortLabel: 'Implemented',
    description: 'Present in the active repository codebase, awaiting broader end-to-end qualification.',
  },
  pending_qualification: {
    id: 'pending_qualification',
    label: 'Pending physical or commercial qualification',
    shortLabel: 'Qualification pending',
    description: 'Requires physical shop hardware, Authenticode signing, or chartered accountant / legal review.',
  },
  planned: {
    id: 'planned',
    label: 'Planned',
    shortLabel: 'Planned',
    description: 'Intended future capability or platform, not ready for shop use today.',
  },
  publicly_released: {
    id: 'publicly_released',
    label: 'Publicly released',
    shortLabel: 'Publicly released',
    description: 'Signed, downloadable general-availability release. Zero items hold this tier today.',
  },
};

export const CAPABILITY_REGISTRY = [
  {
    id: 'offline-local-app',
    area: 'Offline-first Windows app',
    tier: 'installed_windows_verified',
    summary: 'Per-user Tauri v2 desktop app installs with a bundled offline WebView2 runtime, starts cold without internet, and posts sales locally.',
    boundary: 'Automated CI proves offline runner execution; real shop-PC bench testing is tracked as pending.',
    sources: [
      'apps/desktop/src-tauri/tauri.conf.json',
      'apps/desktop/src-tauri/src/main.rs',
      '.github/workflows/windows-local.yml',
    ],
    evidence: 'Runs 47376467086 (R23), 47414458722 (PR #215), 47526798006 (main / R24)',
  },
  {
    id: 'rust-financial-authority',
    area: 'Native Rust financial posting',
    tier: 'installed_windows_verified',
    summary: 'Integer-paise arithmetic with i128 intermediates and half-up rounding. Authoritative checkout quotes return a SHA-256 review digest verified inside the posting transaction, with durable cashier checkpoints and idempotent retry handling.',
    boundary: 'UI previews are never treated as authoritative totals; only committed native transactions alter balances.',
    sources: [
      'packages/local-store/src/billing.rs',
      'packages/local-store/src/checkout.rs',
    ],
    evidence: 'PR #215 (1554ffff), 443 native lib tests per profile (debug & release), runs 47414458722 & 47526798006',
  },
  {
    id: 'sqlcipher-storage',
    area: 'Encrypted SQLite / SQLCipher vault',
    tier: 'installed_windows_verified',
    summary: 'All shop data lives inside an encrypted SQLCipher 4.20.0 (SQLite 3.54.1) database at schema v27. Fails closed if encryption cannot initialize. Device keys live in Windows Credential Manager; user passwords use Argon2id.',
    boundary: 'No plaintext database fallback or password-reset backdoor exists.',
    sources: [
      'packages/local-store/Cargo.toml',
      'packages/local-store/src/lib.rs',
      'packages/local-store/src/device.rs',
      'packages/local-store/src/access.rs',
    ],
    evidence: 'Historical 4.6.1 → 4.20.0 compatibility verified; cipher_memory_security = ON; run 47526798006',
  },
  {
    id: 'split-tenders-credit',
    area: 'Split payments & customer credit (udhaar)',
    tier: 'installed_windows_verified',
    summary: 'One invoice can split across cash, UPI, card and customer credit summing exactly to the bill total in paise. Cash enters the drawer immediately; UPI and card remain marked unverified pending manual bank-statement reconciliation; credit posts to the customer subledger.',
    boundary: 'No automated payment gateway or live bank settlement check runs offline.',
    sources: [
      'packages/local-store/src/payments.rs',
      'packages/local-store/src/customers.rs',
    ],
    evidence: 'validate_allocation & Action::Sale in payments.rs; verified in runs 47376467086 & 47526798006',
  },
  {
    id: 'gst-accounting',
    area: 'GST calculation & historical snapshots',
    tier: 'installed_windows_verified',
    summary: 'Per-product HSN/SAC, inclusive or exclusive pricing, CGST, SGST, IGST and cess component splits, exempt/nil/zero-rated/non-GST categories, item and invoice discounts, and 38-state GSTIN checks. Snapshots are append-only so later rate edits never rewrite old bills.',
    boundary: 'Saved receipts explicitly state: “Local sales receipt. GST tax-invoice compliance is not claimed.” Statutory compliance certification and input tax verification require CA review.',
    sources: [
      'packages/local-store/src/gst.rs',
      'packages/local-store/src/gst-schema.sql',
      'apps/desktop/src/SavedInvoice.tsx',
    ],
    evidence: 'Isolated Windows CI job “Installed nonzero GST and persisted financial audit” passed in runs 47376467086 & 47526798006',
  },
  {
    id: 'inventory-reconciliation',
    area: 'Inventory, returns & six-journal reports',
    tier: 'installed_windows_verified',
    summary: 'Stock quantities use integer milli-units (supports weight and fractional sales). Sales deduct stock atomically; returns track sellable, damaged or no-restock dispositions. P&L, cashbook, inventory value and reconciliation derive directly from six native journals in IST (Asia/Kolkata).',
    boundary: 'Bulk CSV import supports up to 1,000 rows per batch; catalog capped at 25,000 items in current review schema.',
    sources: [
      'packages/local-store/src/catalog.rs',
      'packages/local-store/src/finance_reports.rs',
      'packages/local-store/src/retail_operations.rs',
    ],
    evidence: '10,000-product / 50,000-invoice SQLCipher workload benchmarked in Windows CI run 47376467086 & 47526798006',
  },
  {
    id: 'encrypted-backup-restore',
    area: 'Encrypted backup & restore',
    tier: 'installed_windows_verified',
    summary: 'Exports versioned SQLCipher ciphertext snapshots with SHA-256 manifest digests, previews record counts before restore, rejects tampered or wrong-key files, and writes immutable SQLite recovery audit triggers.',
    boundary: 'Backup frequency reminders are local notes; physical removable USB flash-drive restore and hard power-loss drills are pending bench qualification.',
    sources: [
      'packages/local-store/src/recovery.rs',
      'packages/local-store/src/access.rs',
    ],
    evidence: '45 recovery tests + tampered ciphertext checks in run 47526798006',
  },
  {
    id: 'windows-upgrade-install',
    area: 'Windows installation & in-place upgrade',
    tier: 'installed_windows_verified',
    summary: 'Per-user NSIS setup (no Administrator prompt needed), single-instance file locking, pre-migration ciphertext safety backup, verified 0.3.0 → 0.4.0 in-place upgrade preserving the encrypted vault, and downgrade refusal (allowDowngrades: false).',
    boundary: 'Current CI setup EXE is an unsigned engineering artifact, not a signed production installer.',
    sources: [
      'apps/desktop/src-tauri/tauri.conf.json',
      'packages/local-store/src/lib.rs',
    ],
    evidence: 'Job “Phase 23 upgrade (0.3.0 -> 0.4.0), offline install & 10k/50k scale” passed in run 47526798006',
  },
  {
    id: 'indian-languages',
    area: 'Indian language support',
    tier: 'installed_windows_verified',
    summary: 'English and full Assamese UI with Bengali digits and bundled fonts verified across installed Windows restarts and receipts. Sidecar preference files store language and appearance safely outside the financial vault.',
    boundary: 'Punjabi and other regional catalogues remain partial or in progress; 23 language codes are validated at the sidecar boundary in R25/R27.',
    sources: [
      'apps/desktop/src/locales/as.json',
      'apps/desktop/src/locales/en.json',
      'packages/local-store/src/ui_preferences.rs',
    ],
    evidence: 'Installed-desktop Assamese acceptance merged in PR #217 (main 6f655490)',
  },
  {
    id: 'lan-replication',
    area: 'LAN authority & PostgreSQL replication',
    tier: 'technically_verified',
    summary: 'Local-network hub server modules and forward-compatible PostgreSQL row-level-security migrations verified in Linux/CI test suites.',
    boundary: 'Multi-counter shop sync is not yet qualified or offered as a finished pilot workflow.',
    sources: [
      'packages/local-store/src/lan_authority.rs',
      'packages/local-store/src/replication.rs',
      'apps/desktop/src-tauri/src/hub_server.rs',
    ],
    // W12.9 · was cited as "PR #217 & run 47664376179". The run belongs to PR
    // #220 (unmerged draft, head 67597096) and its workflow is Replication
    // PostgreSQL, not the Windows CI that PR #217 shipped. Naming #217 credited
    // a merged change with an unmerged candidate's run — exactly the tier
    // inflation this page exists to prevent, in the page's own copy.
    evidence: 'PostgreSQL 16.2 RLS upgrade path passed on branch candidate 67597096 (PR #220, unmerged) — run 47664376179, Replication PostgreSQL',
  },
  {
    id: 'quiet-precision-ui',
    area: 'R27 Quiet Precision desktop interface',
    tier: 'implemented',
    summary: 'Updated desktop token system, Overview-first navigation with native catalog and net-sales readouts, and improved loading/error states across all eight work areas.',
    boundary: 'Open draft PR #220 (67597096) built on R26 (639f9212). Full Windows native workflow qualification pending before merge to main.',
    sources: [
      'apps/desktop/src/quiet-precision.css',
      'docs/reviews/R27-DELIVERY.md',
    ],
    evidence: 'Bounded desktop browser & CI checks passed (47664369667, 47664370018); Windows job queued at audit time',
  },
  {
    id: 'physical-hardware-qa',
    area: 'Thermal printers, scanners & USB bench QA',
    tier: 'pending_qualification',
    summary: 'Test procedures exist for 58 mm / 80 mm / A4 Windows spooler printers, USB HID keyboard-wedge barcode scanners, RJ11 printer-kicked cash drawers, and FAT32/exFAT/NTFS USB backup drives.',
    boundary: 'Hosted GitHub Windows runners have no physical peripherals attached. Every physical bench test stays NOT RUN until executed on shop-class hardware.',
    sources: ['docs/pilot/windows-physical-acceptance-package/README.md'],
    evidence: 'Documented physical acceptance package (no physical bench pass claimed)',
  },
  {
    id: 'commercial-signing-legal',
    area: 'Code signing, statutory GST sign-off & legal terms',
    tier: 'pending_qualification',
    summary: 'Authenticode certificate signing with RFC 3161 timestamping, chartered accountant review of printed GST invoice formats, and legal counsel review of Privacy Policy and Terms of Use.',
    boundary: 'Required before supervised live-shop deployment or general public release.',
    sources: [
      'docs/pilot/windows-physical-acceptance-package/README.md',
      'apps/desktop/src/SavedInvoice.tsx',
    ],
    evidence: 'Fail-closed signing check exists in CI; production certificate not yet applied',
  },
  {
    id: 'future-platforms',
    area: 'macOS, Android, iOS & automated payment gateways',
    tier: 'planned',
    summary: 'macOS desktop workflow and mobile companion source trees exist for ongoing engineering evaluation. Live UPI/card gateway settlement and e-invoice portal integration remain future roadmap items.',
    boundary: 'Windows 10/11 (64-bit) is the only first planned release. Other platforms carry no promised dates.',
    sources: [
      '.github/workflows/macos-desktop.yml',
      'public/releases.json',
    ],
    evidence: 'Tracked in releases.json as future possibilities',
  },
  {
    id: 'public-release-status',
    area: 'Public general-availability installer',
    tier: 'publicly_released',
    noneYet: true,
    summary: 'No capability or installer is publicly released yet. GitHub Releases is empty and public/releases.json status is pre-release with no download URL.',
    boundary: 'Early access currently means a direct introduction with the founder before pilot rollout.',
    sources: ['public/releases.json'],
    evidence: 'Zero published releases as of 2026-12-06',
  },
];

export const W09_CORRECTIONS = [
  {
    topic: 'Offline operation',
    w09Claim: 'Inferred that cold launch required a host server and the Windows build was not offline (citing legacy hosted-preview doc docs/windows-offline-architecture.md).',
    verifiedTruth: 'The native Tauri v2 + Rust + SQLCipher Windows app installs offline (bundled offline WebView2 runtime), launches cold offline, and posts sales, stock, credit and reports locally with zero internet access. Verified in CI runs 47376467086, 47414458722 and 47526798006. Physical shop-PC bench testing remains pending.',
  },
  {
    topic: 'GST accounting',
    w09Claim: 'Stated that only a single invoice-wide tax rate existed and GST accounting was absent (citing docs/gst-invoice-requirements.md).',
    verifiedTruth: 'Native Rust GST accounting (gst.rs) implements per-item HSN/SAC, inclusive/exclusive pricing, CGST/SGST/IGST/cess splits, discounts, GSTIN state validation and append-only historical snapshots, verified in an isolated Windows GST audit job. Saved receipts still explicitly disclaim statutory GST tax-invoice compliance pending CA sign-off.',
  },
  {
    topic: 'Split tenders & credit',
    w09Claim: 'Stated that cash-plus-credit split payments were “NOT IMPLEMENTED” and each bill carried only one tender (citing docs/design/cash-plus-credit-split.md).',
    verifiedTruth: 'Native payments.rs (Action::Sale + validate_allocation) supports splitting one bill across cash, UPI, card and customer credit (udhaar) summing exactly to total_paise in i128. UPI and card stay marked unverified until manually matched against bank statements.',
  },
];

export const ENGINEERING_MILESTONES = [
  {
    id: 'r27',
    date: 'Dec 2026',
    tag: 'Open draft PR #220',
    commit: '67597096',
    title: 'Quiet Precision desktop design system & Overview metrics',
    summary: 'Brings unified light and dark semantic surfaces, Overview-first unlock navigation, native catalog/net-sales/receivables readouts, and explicit error recovery to the Windows desktop interface. Windows native CI qualification in progress.',
    merged: false,
  },
  {
    id: 'r26',
    date: 'Dec 2026',
    tag: 'Branch candidate',
    commit: '639f9212',
    title: 'Overview-first workspace layout & finance tab polish',
    summary: 'Reorganized the desktop navigation around eight shop work areas (Overview, Counter, Stock & reorder, Udhaar khata, Suppliers & purchases, Payments & closing, Finance, Business & settings) with dedicated finance sub-tabs.',
    merged: false,
  },
  {
    id: 'r25',
    date: 'Dec 2026',
    tag: 'Open PR #219',
    commit: 'f18d11e7',
    title: 'Sidecar UI preferences & unlock theme preservation',
    summary: 'Moved interface language and light/dark/system preferences into bounded, atomic sidecar files outside the financial database so unlocking the workspace never resets a shop’s display preference.',
    merged: false,
  },
  {
    id: 'r24',
    date: '5 Dec 2026',
    tag: 'Merged to main · PR #217',
    commit: '6f655490',
    title: 'Recovery hardening, Assamese acceptance & PostgreSQL RLS',
    summary: 'Verified installed-desktop Assamese receipt formatting (including Bengali numerals across restarts), tightened fail-closed backup recovery tests, and validated forward PostgreSQL 16.2 row-level security upgrades. Windows CI run 47526798006 passed.',
    merged: true,
  },
  {
    id: 'r17',
    date: '5 Dec 2026',
    tag: 'Merged to main · PR #215',
    commit: '1554ffff',
    title: 'Authoritative checkout review digests & SQLCipher 4.20.0',
    summary: 'Bound every new checkout quote to a SHA-256 review digest verified inside the native posting transaction, added sales-return reversal receipts, and updated bundled SQLCipher to 4.20.0 (SQLite 3.54.1) with verified 4.6.1 compatibility.',
    merged: true,
  },
  {
    id: 'r16-r23',
    date: 'Dec 2026',
    tag: 'Merged foundation',
    commit: 'c33eed11',
    title: 'Native GST splits, split tenders, offline upgrade & scale verification',
    summary: 'Added append-only CGST/SGST/IGST/cess snapshots, cash/UPI/card/credit split payments, per-user offline NSIS installer, genuine 0.3.0 → 0.4.0 upgrade verification, and 10,000-product / 50,000-invoice SQLCipher benchmarking (run 47376467086).',
    merged: true,
  },
];

/* ---------------------------------------------------------------------------
   Integer-paise arithmetic ported from packages/local-store/src/billing.rs
   --------------------------------------------------------------------------- */

export function lineTotalPaise(quantityMilli, unitPricePaise) {
  return Math.round((quantityMilli * unitPricePaise) / 1000);
}

export function taxTotalPaise(subtotalPaise, basisPoints) {
  return Math.round((subtotalPaise * basisPoints) / 10000);
}

const inrExact = new Intl.NumberFormat('en-IN', {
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

export const formatPaise = (paise) => inrExact.format(paise / 100);
export const formatRupees = (rupees) => inrWhole.format(rupees);

/**
 * Worked illustrative bill preserving W09 Concept A's iconic ₹1,129.80 figure
 * (113 precision ticks × ₹10) while reflecting real native CGST/SGST splits
 * and split-tender allocation (cash + UPI + customer credit).
 */
export const WORKED_BILL = (() => {
  const lines = [
    {
      sku: 'ATTA-5KG',
      hsn: '1101',
      name: 'Aashirvaad Atta 5kg',
      unitLabel: 'bag',
      qty: 2,
      qtyMilli: 2000,
      unitPaise: 27500,
      stockBefore: 18,
      stockAfter: 16,
      rateBps: 500,
    },
    {
      sku: 'TEA-500G',
      hsn: '0902',
      name: 'Tata Tea Gold 500g',
      unitLabel: 'pack',
      qty: 1,
      qtyMilli: 1000,
      unitPaise: 31000,
      stockBefore: 14,
      stockAfter: 13,
      rateBps: 500,
    },
    {
      sku: 'MILK-1L',
      hsn: '0401',
      name: 'Amul Taaza 1L',
      unitLabel: 'carton',
      qty: 3,
      qtyMilli: 3000,
      unitPaise: 7200,
      stockBefore: 24,
      stockAfter: 21,
      rateBps: 500,
    },
  ].map((line) => ({
    ...line,
    totalPaise: lineTotalPaise(line.qtyMilli, line.unitPaise),
  }));

  const subtotalPaise = lines.reduce((sum, l) => sum + l.totalPaise, 0); // 107600 (₹1,076.00)
  const taxBps = 500; // 5% exclusive illustration -> ₹53.80 split 2.5% CGST + 2.5% SGST
  const taxPaise = taxTotalPaise(subtotalPaise, taxBps); // 5380
  const cgstPaise = Math.floor(taxPaise / 2); // 2690 (₹26.90)
  const sgstPaise = taxPaise - cgstPaise; // 2690 (₹26.90)
  const totalPaise = subtotalPaise + taxPaise; // 112980 (₹1,129.80)

  const tenders = [
    { method: 'cash', label: 'Cash', amountPaise: 60000, status: 'Recorded in drawer' },
    { method: 'upi', label: 'UPI', amountPaise: 32980, reference: 'UPI-SAMPLE-4417', status: 'Unverified · awaiting match' },
    { method: 'credit', label: 'Customer credit', amountPaise: 20000, customer: 'R. Sharma (Sample)', status: 'Posted to udhaar khata' },
  ];

  return {
    number: 'S-000000000142',
    reviewDigestShort: '9c4f21a8…7e0b',
    dateLabel: '19:40 IST · Illustrative sale',
    shopName: 'Sample Kirana Store',
    customerName: 'R. Sharma (Sample)',
    ticksCount: 113, // 113 × ₹10 = ₹1,130 scale framing ₹1,129.80
    lines,
    subtotalPaise,
    taxBps,
    taxPaise,
    cgstPaise,
    sgstPaise,
    totalPaise,
    tenders,
    dayPositionBefore: {
      salesPaise: 2632000, // ₹26,320.00
      drawerCashPaise: 1140000, // ₹11,400.00
      pendingUpiPaise: 985000, // ₹9,850.00
      receivablesPaise: 507000, // ₹5,070.00
    },
    dayPositionAfter: {
      salesPaise: 2632000 + totalPaise, // ₹27,449.80
      drawerCashPaise: 1140000 + 60000, // ₹12,000.00
      pendingUpiPaise: 985000 + 32980, // ₹10,179.80
      receivablesPaise: 507000 + 20000, // ₹5,270.00
    },
  };
})();
