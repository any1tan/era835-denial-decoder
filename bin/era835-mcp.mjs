#!/usr/bin/env node
import readline from 'node:readline';
import fs from 'node:fs';
import {lookup, reconcile, sample, usd} from '../extension/core.mjs';

const pkg = JSON.parse(fs.readFileSync(new URL('../package.json', import.meta.url), 'utf8'));

const TOOLS = [
  {
    name: 'parse_x12_835_denials',
    description:
      'Parse synthetic or de-identified X12 835 ERA remittance segments (CLP, SVC, CAS, LQ*HE) in exact integer cents, rank CARC/RARC denial adjustments, and verify claim balance offline with zero network calls.',
    inputSchema: {
      type: 'object',
      properties: {
        edi_text: {
          type: 'string',
          description: 'X12 835 EDI excerpt (~ delimited). Pass "SAMPLE" to run the built-in synthetic demo claim.'
        }
      },
      required: ['edi_text']
    }
  },
  {
    name: 'explain_carc_rarc_code',
    description:
      'Explain an X12 835 Claim Adjustment Group (CO, PR, OA, PI, CR), CARC reason code (e.g. CO-45, CO-16, PR-2, CO-197), or RARC remark code (e.g. N130) offline.',
    inputSchema: {
      type: 'object',
      properties: {
        code: {
          type: 'string',
          description: 'Group, CARC, or RARC code such as CO-45, PR-1, CARC 16, or N130.'
        }
      },
      required: ['code']
    }
  }
];

function serializeResult(rawInput) {
  const input = rawInput.trim().toUpperCase() === 'SAMPLE' ? sample : rawInput;
  const r = reconcile(input);
  return {
    balanced: r.balanced,
    checks: r.checks.map((c) => ({
      kind: c.kind,
      position: c.position,
      billed_cents: c.billed.toString(),
      billed_usd: usd(c.billed),
      paid_cents: c.paid.toString(),
      paid_usd: usd(c.paid),
      adjusted_cents: c.adjusted.toString(),
      adjusted_usd: usd(c.adjusted),
      delta_cents: c.delta.toString(),
      delta_usd: usd(c.delta)
    })),
    adjustments: r.adjustments.map((a) => {
      const code = `${a.group}-${a.reason}`;
      const desc = lookup(code).map(([, text]) => text).join(' — ');
      return {
        code,
        group: a.group,
        reason: a.reason,
        amount_cents: a.value.toString(),
        amount_usd: usd(a.value),
        explanation: desc || undefined
      };
    }),
    remark_codes: r.remarkCodes.map((rc) => ({
      code: rc,
      explanation: lookup(rc).map(([, text]) => text).join(' — ')
    })),
    privacy_mode: 'local_stdio_zero_network_zero_phi_retention'
  };
}

function handleMessage(msg) {
  if (!msg || typeof msg !== 'object') return null;
  const {id, method, params = {}} = msg;

  if (method === 'initialize') {
    return {
      jsonrpc: '2.0',
      id,
      result: {
        protocolVersion: '2024-11-05',
        capabilities: {tools: {}},
        serverInfo: {
          name: 'era835-denial-decoder',
          version: pkg.version
        }
      }
    };
  }

  if (method === 'notifications/initialized' || id === undefined) {
    return null;
  }

  if (method === 'ping') {
    return {jsonrpc: '2.0', id, result: {}};
  }

  if (method === 'tools/list') {
    return {jsonrpc: '2.0', id, result: {tools: TOOLS}};
  }

  if (method === 'tools/call') {
    const name = params?.name;
    const args = params?.arguments || {};
    try {
      if (name === 'parse_x12_835_denials') {
        const ediText = String(args.edi_text ?? '');
        const parsed = serializeResult(ediText);
        return {
          jsonrpc: '2.0',
          id,
          result: {
            content: [{type: 'text', text: JSON.stringify(parsed, null, 2)}]
          }
        };
      }
      if (name === 'explain_carc_rarc_code') {
        const code = String(args.code ?? '');
        const entries = lookup(code).map(([key, description]) => ({key, description}));
        return {
          jsonrpc: '2.0',
          id,
          result: {
            content: [{type: 'text', text: JSON.stringify({code, entries}, null, 2)}]
          }
        };
      }
      return {
        jsonrpc: '2.0',
        id,
        error: {code: -32601, message: `Unknown tool: ${name}`}
      };
    } catch (err) {
      return {
        jsonrpc: '2.0',
        id,
        result: {
          isError: true,
          content: [{type: 'text', text: `Error: ${err.message}`}]
        }
      };
    }
  }

  return {
    jsonrpc: '2.0',
    id,
    error: {code: -32601, message: `Method not found: ${method}`}
  };
}

const rl = readline.createInterface({input: process.stdin, crlfDelay: Infinity});
rl.on('line', (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;
  let parsed;
  try {
    parsed = JSON.parse(trimmed);
  } catch {
    process.stdout.write(
      JSON.stringify({jsonrpc: '2.0', id: null, error: {code: -32700, message: 'Parse error'}}) + '\n'
    );
    return;
  }
  const resp = handleMessage(parsed);
  if (resp) {
    process.stdout.write(JSON.stringify(resp) + '\n');
  }
});
