# ERA835 Denial Decoder & Zero-PHI MCP Server

[![CI](https://github.com/any1tan/era835-denial-decoder/actions/workflows/ci.yml/badge.svg)](https://github.com/any1tan/era835-denial-decoder/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![ERA835 Denial Decoder MCP server](https://glama.ai/mcp/servers/any1tan/era835-denial-decoder/badges/score.svg)](https://glama.ai/mcp/servers/any1tan/era835-denial-decoder)

Zero-PHI **Model Context Protocol (MCP) Server** (both offline local `stdio` and stateless public **Streamable HTTP** at `https://api.any1tan.com/mcp/era835`), **Chrome/Edge MV3 extension**, and **zero-dependency CLI** to decode X12 835 CARC/RARC denial codes, inspect adjustment group responsibility (`CO`, `PR`, `OA`, `PI`, `CR`), and reconcile claim/service-line balances in exact integer cents.

- **Browser Zero-Upload ERA 835 Viewer:** [era835viewer.com](https://era835viewer.com/)
- **Native macOS Desktop App (`$49.99` one-time):** [ERA835Desk for Mac](https://era835viewer.com/mac/)
- **Any1Tan Live MCP Directory (7 Production MCP Servers):** [mcp.any1tan.com](https://mcp.any1tan.com/) ([`/.well-known/mcp.json`](https://mcp.any1tan.com/.well-known/mcp.json))

## Open-Core (MIT Free) vs. RemitDesk 835 Studio Pro (`$19` One-Time Instant ZIP)

| Edition & Capability | Open-Core MIT (This Repo — `$0`) | [RemitDesk 835 Studio Pro (`$19` One-Time ZIP)](https://ko-fi.com/s/fec410639a) |
| --- | --- | --- |
| Zero-PHI `X12 835` `BPR`/`CLP`/`SVC`/`CAS` integer-cent balancer & `CARC`/`RARC` lookup (`stdio` MCP, Streamable HTTP, CLI & unpacked MV3) | Included (`MIT`) | Included (`MIT`) |
| Offline Single-File HTML5 Remittance Studio (`connect-src 'none'`, 4/5/6-week EFT calendar, signed `PLB` `WO`/`L6` recoupment reconciler, `BPR03='D'` debit polarity & 1-click CMS appeal exporter) + Chrome/Firefox MV3 Bundle | — | **Included in Instant `.ZIP`** |
| Checkout & Terms | Free (`npx` / `git clone`) | **[1-Click `$19` Instant Download](https://ko-fi.com/s/fec410639a)** (Card, Apple Pay & PayPal · No Subscription) |

> **Direct `$19` Instant Checkout:** **[Download RemitDesk 835 Studio Pro (`$19` One-Time `.ZIP`)](https://ko-fi.com/s/fec410639a)** · Free zero-upload browser workbench: **[era835viewer.com](https://era835viewer.com/)** · All bundles: **[ko-fi.com/1tanany/shop](https://ko-fi.com/1tanany/shop)**

![ERA835 Denial Decoder workspace](docs/01-workspace.png)

---

## Zero-PHI / HIPAA-Safe Architecture

Healthcare Electronic Remittance Advice (`X12 835`) files routinely contain Protected Health Information (PHI). Choose the execution boundary that matches your data sensitivity:

1. **Real Clinic PHI (`100%` Local / Zero Network):**
   - Run the local `stdio` MCP server (`node bin/era835-mcp.mjs` or `npx -y github:any1tan/era835-denial-decoder` — zero npm dependencies, zero network sockets), OR
   - Open files in-browser at [era835viewer.com](https://era835viewer.com/) / offline in [ERA835Desk for Mac](https://era835viewer.com/mac/), where bytes never leave your machine.
2. **Synthetic & De-Identified X12 835 Testing (`0`-Install Remote Streamable HTTP):**
   - Connect directly to `https://api.any1tan.com/mcp/era835` (`MCP JSON-RPC 2.0`, protocol `2024-11-05`).
   - Runs inside a read-only container as `nobody` with **zero database, zero payload logging, and automatic claim-ID masking**.

---

## 1-Click MCP Client Configs (Claude Desktop, Cursor, Windsurf, Cline)

### Option A: Zero-Install Remote Streamable HTTP (`https://api.any1tan.com/mcp/era835`)

Best for synthetic / redacted X12 835 denial testing and immediate CARC/RARC code lookups with zero local install.

#### Cursor (`~/.cursor/mcp.json`) & Windsurf (`~/.codeium/windsurf/mcp_config.json`)

```json
{
  "mcpServers": {
    "era835-denial-decoder": {
      "url": "https://api.any1tan.com/mcp/era835"
    }
  }
}
```

#### Claude Desktop (`claude_desktop_config.json` via `mcp-remote` bridge)

```json
{
  "mcpServers": {
    "era835-denial-decoder": {
      "command": "npx",
      "args": [
        "-y",
        "mcp-remote",
        "https://api.any1tan.com/mcp/era835"
      ]
    }
  }
}
```

#### Cline (`cline_mcp_settings.json`)

```json
{
  "mcpServers": {
    "era835-denial-decoder": {
      "url": "https://api.any1tan.com/mcp/era835",
      "transportType": "streamableHttp",
      "disabled": false,
      "autoApprove": [
        "parse_x12_835_denials",
        "explain_carc_rarc_code"
      ]
    }
  }
}
```

### Option B: 100% Offline Local `stdio` MCP (Clinic PHI-Safe, Zero Network)

Works identically in **Claude Desktop**, **Cursor**, **Windsurf**, and **Cline** after cloning or installing from GitHub (`Node.js >= 18`):

```json
{
  "mcpServers": {
    "era835-local-offline": {
      "command": "npx",
      "args": [
        "-y",
        "--package=github:any1tan/era835-denial-decoder",
        "era835-mcp"
      ]
    }
  }
}
```

*(For strictly air-gapped workstations, clone this repository once and point `"command": "node", "args": ["/absolute/path/to/era835-denial-decoder/bin/era835-mcp.mjs"]`.)*

---

## MCP Tools Exposed

| Tool Name | Arguments | Description |
| --- | --- | --- |
| `parse_x12_835_denials` | `edi_text: string` | Parses `X12 835` remittance segments (`BPR`, `CLP`, `SVC`, `CAS`, `LQ*HE`) in exact integer cents, verifies claim/service balancing, and ranks denial adjustment codes. Pass `"SAMPLE"` on local `stdio` to test the built-in synthetic claim. |
| `explain_carc_rarc_code` | `code: string` | Explains X12 835 adjustment groups (`CO`, `PR`, `OA`, `PI`, `CR`), CARC reason codes (`CO-45`, `CO-16`, `CO-197`, `PR-1`, `PR-2`), and RARC remark codes (`N130`). |

### Quick `curl` Verification Against Live Endpoint

```bash
curl -sS -X POST https://api.any1tan.com/mcp/era835 \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"parse_x12_835_denials","arguments":{"edi_text":"BPR*I*120.50*C~CLP*CLM001*1*250.00*120.50~CAS*CO*45*90.00~CAS*PR*1*39.50~"}}}'
```

---

## Try Online on Glama MCP Registry

You can inspect this server on the [Glama MCP Server listing](https://glama.ai/mcp/servers/any1tan/era835-denial-decoder), where users can:
- Browse the server's tool schemas and check its automated quality & security score
- Test the server online using [Glama MCP Inspector](https://glama.ai/mcp/inspector)

Discover all 7 live MCP endpoints published by Any1Tan Studio at [mcp.any1tan.com](https://mcp.any1tan.com/) ([`/.well-known/mcp.json`](https://mcp.any1tan.com/.well-known/mcp.json)).

---

## Why Integer Cents & Zero-Network Matter

Floating-point binary math drifts on multi-line payer adjustments (`0.1 + 0.2 !== 0.3`). This engine parses `CLP`, `SVC`, `CAS`, and reversal adjustments in exact `BigInt` integer cents, flagging even a `$0.01` payer variance immediately.

![ERA835 Denial Decoder balance verification](docs/02-review.png)

## Chrome / Edge Extension & CLI Usage

### Chrome / Edge Extension (Unpacked)

1. Download the latest `.zip` from [GitHub Releases](https://github.com/any1tan/era835-denial-decoder/releases/latest) and extract it.
2. Open `chrome://extensions` (or `edge://extensions`), enable **Developer mode**, and click **Load unpacked**.
3. Open the popup or Side Panel and click **Load Sample** (`CO-45` + `N130` balancing check).

### Zero-Dependency CLI (`Node 18+`)

```bash
node bin/cli.mjs --lookup CO-45
node bin/cli.mjs --sample
node bin/cli.mjs --json excerpt.txt
cat excerpt.txt | node bin/cli.mjs -
```

## Privacy Guarantee & Companion Local-First Tools

No analytics, no telemetry, and no persistent payload storage ([Privacy Policy](https://era835viewer.com/privacy/era835-denial-decoder-mv3)). Built by [Any1Tan Studio](https://any1tan.com/):

- **[era835viewer.com](https://era835viewer.com/)** — Full browser X12 835 ERA viewer, `BPR02` check-total reconciliation, `PLB` provider adjustments, 1-click CARC/RARC Payer Appeal Letter drafter & CSV export ([ERA835Desk for Mac](https://era835viewer.com/mac/) · [Mac App Store](https://apps.apple.com/us/app/era835desk-remittance-review/id6841830911?mt=12)).
- **[bankstatementextractor.com](https://bankstatementextractor.com/)** — Local-first PDF/CSV bank statement to QuickBooks `QBO` / `OFX` / `Excel` converter & balance validator.
- **[pakfileeditor.com](https://pakfileeditor.com/)** — Zero-upload WebAssembly `.PAK` / game archive magic-byte inspector, hex viewer, and asset extractor.
- **[mcp.any1tan.com](https://mcp.any1tan.com/)** — Full directory of Any1Tan Studio live Streamable HTTP MCP endpoints and B2B volume licensing.

## Run Tests Locally

```bash
npm test
```

## License

[MIT](LICENSE)
