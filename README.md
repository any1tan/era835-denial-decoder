# ERA835 Denial Decoder

[![CI](https://github.com/any1tan/era835-denial-decoder/actions/workflows/ci.yml/badge.svg)](https://github.com/any1tan/era835-denial-decoder/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

Offline **Chrome/Edge MV3 extension** and **zero-dependency CLI** to decode common X12 835 CARC/RARC denial codes, inspect adjustment group responsibility (`CO`, `PR`, `OA`, `PI`, `CR`), and verify claim/service-line balances in integer cents — with **zero network calls**.

![ERA835 Denial Decoder workspace](docs/01-workspace.png)

## Why Integer Cents & Zero-Network Matter

Remittance advice (`X12 835`) excerpts routinely contain sensitive billing details. This open-source companion runs strictly in memory on your machine (`connect-src 'none'`), checks `CLP`, `SVC`, `CAS`, and `LQ*HE` lines in exact integer cents (no floating-point rounding drift), and supports reversal adjustments.

![ERA835 Denial Decoder balance verification](docs/02-review.png)

## Install

### Chrome / Edge Extension (Unpacked)

1. Download `era835-denial-decoder-v1.1.1.zip` from [GitHub Releases](https://github.com/any1tan/era835-denial-decoder/releases/latest) and extract it.
2. Open `chrome://extensions` (or `edge://extensions`), enable **Developer mode**, and click **Load unpacked**.
3. Select the extracted folder. Open the popup or Side Panel and click **Load Sample** (`CO-45` + `N130` balancing check).

### Zero-Dependency CLI (Node 18+)

```bash
node bin/cli.mjs --lookup CO-45
node bin/cli.mjs --sample
node bin/cli.mjs --json excerpt.txt
cat excerpt.txt | node bin/cli.mjs -
```

## Privacy Guarantee

No external requests, no analytics, no persistent storage. Read the full policy: [era835viewer.com/privacy/era835-denial-decoder-mv3](https://era835viewer.com/privacy/era835-denial-decoder-mv3).

## Free Open-Source vs Pro (`ERA835Desk` — `$49.99` One-Time)

| Feature | Open-Source Extension & CLI (`MIT`) | Pro: ERA835Desk for Mac (`$49.99` one-time) & Web |
| --- | --- | --- |
| Look up common CARC / RARC / group codes | Free, offline | Included |
| Check pasted `CLP` / `SVC` / `CAS` / `LQ*HE` excerpts | Free, single excerpt | Included |
| Parse full X12 835 files & `PLB` provider balances | Not included | **Included** |
| Batch multi-file import | Not included | **Included** |
| Standard & redacted CSV export (omits direct identifiers) | Not included | **Included** |
| Zero-upload native macOS desktop app | — | [ERA835Desk Overview](https://era835viewer.com/mac/) · [Mac App Store](https://apps.apple.com/us/app/era835desk-remittance-review/id6841830911?mt=12) · [Direct DMG](https://era835viewer.com/mac/downloads/ERA835Desk.dmg) |
| Browser viewer & pricing | — | [era835viewer.com](https://era835viewer.com/) · [Pricing](https://era835viewer.com/pricing) |

> If you also reconcile bank statements or 835 controls inside Excel / Google Sheets, see [folio-reconcile-preview](https://github.com/any1tan/folio-reconcile-preview).

## Run Tests Locally

```bash
npm test
```

Includes 38 unit tests covering CARC/RARC lookup, integer-cent math, reversals, malformed segments, plus CLI integration tests.

## License

[MIT](LICENSE)
