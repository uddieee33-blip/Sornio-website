# Product Media Asset Guide (W10 Centralized Registry)

Every desktop application screenshot rendered on the Sornio website comes from **one** centralized registry:

```
src/data/productMedia.js
```

Asset files live in:

```
public/product/captures/
```

## Current asset provenance

The files currently stored in `public/product/captures/` are **genuine headless-Chromium captures of the running `apps/desktop` React/Vite application** sourced from:

- Repository: `uddieee33-blip/Sornio`
- Commit: `6759709692af425c30ae346aef5cf72d16d2d2f4` (open draft PR #220, R27 *Quiet Precision*, based on R26 `639f921235c3c12e8fd6e11cc3cadb1f6f42d23b`)
- Backend: synthetic in-memory Tauri IPC fixture (`Use test data only`)
- Status: **`capture-preview` — NOT native installed Windows screenshots, NOT cleared for final production marketing**

| File | Dimensions | Source in `Sornio` | Slot |
|---|---|---|---|
| `overview-dark.png` | 1365×1000 | `docs/reviews/r27-gallery/r27/r27-shell-dark.png` | `overviewWorkspace` |
| `counter-dark.png` | 1365×1000 | `docs/reviews/r27-gallery/r27/r27-checkout-dark.png` | `counterWorkspace` |
| `split-payment-light.png` | 977×517 | `docs/reviews/r27-gallery/r27/r27-checkout-payment.png` | `splitPaymentWorkspace` |
| `stock-dark.png` | 1365×1000 | `docs/reviews/r27-gallery/r27/r27-stock-dark.png` | `inventoryWorkspace` |
| `customers-dark.png` | 1365×1000 | `docs/reviews/r27-gallery/r27/r27-customers-dark.png` | `customersWorkspace` |
| `payments-closing-dark.png` | 1365×1000 | `docs/reviews/r27-gallery/r27/r27-operations-dark.png` | `closingWorkspace` |
| `finance-dark.png` | 1365×1000 | `docs/reviews/r27-gallery/r27/r27-finance-dark.png` | `financeWorkspace` |
| `settings-dark.png` | 1365×1000 | `docs/reviews/r27-gallery/r27/r27-settings-dark.png` | `settingsWorkspace` |

## Replacing captures without touching layouts

Because Sornio's desktop interface continues to evolve:

1. Capture clean, unretouched screenshots at **1365×1000** (or 16:11 / 4:3 desktop proportion) using founder-approved sample store names (never real customer records or PII).
2. Drop the new PNG/WebP files into `public/product/captures/` (keeping the same filenames or updating `src` paths).
3. Update `MEDIA_PROVENANCE` (`revision`, `commitSha`, `captureMode`, `approvedForProduction`, `shortDisclosure`) and slot `mode` (`capture-preview` → `approved-native`) in `src/data/productMedia.js`.
4. Adjust `focusZoom` (`scale`, `originX`, `originY`) only if key UI sections moved inside a screen.
5. Re-run `npm run build` and `npm run test:browser`.

## Captures still required for production launch

- Native installed Windows 11 dark-mode Overview with live SQLCipher data
- Native dark-mode Counter screen with populated cart lines and live GST preview
- Native dark-mode Allocate payment panel (cash + UPI + customer credit split)
- Native Finance → GST tab showing CGST, SGST, IGST and HSN breakdown
- Clean 80 mm / 58 mm saved receipt preview (without sticky header overlap) carrying the statutory disclaimer
- Encrypted backup export and preview-before-restore confirmation dialog on Windows
- Short 10–15 second real counter recording on physical Windows hardware

### W11 review optimization

`overview-dark.webp` is a lossy WebP encoding of the same `overview-dark.png` R27 capture, used only as a responsive browser format for the opening image. It does not represent a newer product capture and carries the identical fixture-data and production-approval limitations above. The original PNG remains the fallback and provenance source.
