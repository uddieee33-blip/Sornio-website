export const capabilities = [
  {
    id: 'billing', number: '01', label: 'Billing', eyebrow: 'THE EVERYDAY EXCHANGE',
    headline: 'Make space for the person in front of you.',
    description: 'A considered checkout concept that keeps the conversation human and the details clear.',
    metric: '₹ 4,280', metricLabel: 'ILLUSTRATIVE DAY TOTAL',
    rows: [['Bajra flour · 1 kg', '₹ 96'], ['Steel tiffin · 3 tier', '₹ 780'], ['Cycle light · USB', '₹ 1,250']],
    stamp: 'SAMPLE COUNTER · NOT A CUSTOMER',
  },
  {
    id: 'inventory', number: '02', label: 'Inventory', eyebrow: 'WHAT IS ON THE SHELF',
    headline: 'See what is here, and what needs attention.',
    description: 'A calmer stock view, with the next useful detail closer to hand.',
    metric: '1,248', metricLabel: 'SAMPLE ITEMS IN VIEW',
    rows: [['Inner tube · 700C', '18 in stock'], ['City helmet · M', '4 remaining'], ['Chain oil · 100 ml', '32 in stock']],
    stamp: 'SAMPLE STOCK · NOT LIVE DATA',
  },
  {
    id: 'purchasing', number: '03', label: 'Purchasing', eyebrow: 'THE NEXT RESTOCK',
    headline: 'Make the next order feel less like a guess.',
    description: 'Bring supplier notes and replenishment into the same line of sight.',
    metric: '₹ 18,640', metricLabel: 'SAMPLE ORDER VALUE',
    rows: [['Supplier A · sample', '6 line items'], ['Supplier B · sample', 'Draft order'], ['Last received', '18 Oct · sample']],
    stamp: 'CONCEPTUAL PURCHASING FLOW',
  },
  {
    id: 'customers', number: '04', label: 'Customers', eyebrow: 'PEOPLE WHO RETURN',
    headline: 'Keep the relationship in the picture.',
    description: 'A useful customer context, without making people feel like records.',
    metric: '46', metricLabel: 'SAMPLE CUSTOMER ACCOUNTS',
    rows: [['Aman K.', 'Account · ₹ 840'], ['Nisha R.', 'Last visit · today'], ['Walk-in customer', 'No account needed']],
    stamp: 'FICTIONAL SAMPLE PROFILES',
  },
  {
    id: 'finance', number: '05', label: 'Finance', eyebrow: 'THE SHAPE OF A DAY',
    headline: 'Make the numbers easier to live with.',
    description: 'A conceptual view that brings sales, costs and cash movement into focus.',
    metric: '₹ 3,420', metricLabel: 'SAMPLE NET MOVEMENT',
    rows: [['Sales · sample', '₹ 12,780'], ['Purchases · sample', '− ₹ 6,940'], ['Cash movement · sample', '₹ 3,420']],
    stamp: 'ILLUSTRATIVE FIGURES · NOT ADVICE',
  },
  {
    id: 'reports', number: '06', label: 'Reporting', eyebrow: 'A CLEARER CLOSE',
    headline: 'End the day with the whole story.',
    description: 'A considered summary concept for the moments when a business owner steps back.',
    metric: '₹ 28,450', metricLabel: 'SAMPLE SALES SUMMARY',
    rows: [['Sales · sample', '₹ 28,450'], ['Returns · sample', '₹ 1,200'], ['Orders · sample', '38 transactions']],
    stamp: 'CONCEPTUAL END-OF-DAY VIEW',
  },
];

export const industries = [
  { id: 'retail', label: 'Independent retail', short: 'Retail', scene: 'A counter, a small stockroom, and a dozen decisions before lunch.', marker: '01' },
  { id: 'cycle', label: 'Cycle & automotive', short: 'Cycle & auto', scene: 'Parts, service, and the satisfaction of getting someone moving again.', marker: '02' },
  { id: 'apparel', label: 'Apparel & lifestyle', short: 'Apparel', scene: 'A changing collection, considered down to the last size and colour.', marker: '03' },
  { id: 'electronics', label: 'Electronics', short: 'Electronics', scene: 'Detailed products, careful comparisons, and a confident handover.', marker: '04' },
  { id: 'hardware', label: 'Hardware', short: 'Hardware', scene: 'A practical catalogue where one missing fitting can hold up a job.', marker: '05' },
  { id: 'grocery', label: 'Grocery', short: 'Grocery', scene: 'Fresh produce, familiar faces, and a rhythm that changes by the hour.', marker: '06' },
  { id: 'hospitality', label: 'Hospitality', short: 'Hospitality', scene: 'A front-of-house flow that leaves more attention for the guest.', marker: '07' },
];

export const platforms = [
  { id: 'windows', name: 'Windows', status: 'FIRST PLANNED RELEASE', className: 'windows-device' },
  { id: 'android', name: 'Android', status: 'FUTURE POSSIBILITY', className: 'android-device' },
  { id: 'iphone', name: 'iPhone', status: 'FUTURE POSSIBILITY', className: 'iphone-device' },
  { id: 'ipad', name: 'iPad', status: 'FUTURE POSSIBILITY', className: 'ipad-device' },
  { id: 'macos', name: 'macOS', status: 'FUTURE POSSIBILITY', className: 'macos-device' },
];
