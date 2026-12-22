#!/usr/bin/env node
import fs from 'node:fs';
import {lookup, reconcile, sample, usd} from '../extension/core.mjs';

const pkg = JSON.parse(fs.readFileSync(new URL('../package.json', import.meta.url), 'utf8'));

function printHelp() {
  process.stdout.write(
    `era835-decode v${pkg.version}\n` +
    `Look up X12 835 CARC/RARC denial codes and verify pasted claim/service balances offline.\n\n` +
    `Usage:\n` +
    `  era835-decode --lookup <CODE> [--json]\n` +
    `  era835-decode --sample [--json]\n` +
    `  era835-decode <file.835|-> [--json]\n\n` +
    `Options:\n` +
    `  --lookup <code>  Look up group/CARC/RARC code (e.g. CO-45, PR-2, N130)\n` +
    `  --sample         Parse the built-in synthetic demo claim excerpt\n` +
    `  --json           Emit JSON output (BigInt cents serialized as strings)\n` +
    `  --version        Print version and exit\n` +
    `  -h, --help       Show this help message\n`
  );
}

function safeJson(obj) {
  return JSON.stringify(obj, (_, v) => (typeof v === 'bigint' ? v.toString() : v), 2) + '\n';
}

function readStdin() {
  return fs.readFileSync(0, 'utf8');
}

function main(argv) {
  let asJson = false;
  let useSample = false;
  let lookupCode = null;
  const files = [];

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '-h' || arg === '--help') {
      printHelp();
      return 0;
    }
    if (arg === '--version') {
      process.stdout.write(`${pkg.version}\n`);
      return 0;
    }
    if (arg === '--json') asJson = true;
    else if (arg === '--sample') useSample = true;
    else if (arg === '--lookup') {
      lookupCode = argv[++i];
      if (!lookupCode) {
        process.stderr.write('Missing value for --lookup\n');
        return 2;
      }
    } else if (arg === '-' || !arg.startsWith('-')) {
      files.push(arg);
    } else {
      process.stderr.write(`Unknown option: ${arg}\n`);
      return 2;
    }
  }

  if (lookupCode) {
    const entries = lookup(lookupCode);
    if (asJson) {
      process.stdout.write(safeJson({code: lookupCode, entries}));
    } else if (!entries.length) {
      process.stdout.write(`No local description found for "${lookupCode}".\n`);
    } else {
      for (const [k, v] of entries) {
        process.stdout.write(`${k}: ${v}\n`);
      }
    }
    return entries.length ? 0 : 1;
  }

  let input;
  if (useSample) {
    input = sample;
  } else if (files.length === 1) {
    input = files[0] === '-' ? readStdin() : fs.readFileSync(files[0], 'utf8');
  } else {
    printHelp();
    return 2;
  }

  let result;
  try {
    result = reconcile(input);
  } catch (err) {
    process.stderr.write(`Error: ${err.message}\n`);
    return 1;
  }

  if (asJson) {
    process.stdout.write(safeJson(result));
  } else {
    process.stdout.write(`Balanced: ${result.balanced ? 'YES' : 'NO'}\n`);
    for (const c of result.checks) {
      process.stdout.write(
        `  ${c.kind} #${c.position}: billed=${usd(c.billed)} paid=${usd(c.paid)} adjusted=${usd(c.adjusted)} delta=${usd(c.delta)}\n`
      );
    }
    if (result.adjustments.length) {
      process.stdout.write('Adjustments:\n');
      for (const a of result.adjustments) {
        process.stdout.write(`  ${a.group}-${a.reason}: ${usd(a.value)}\n`);
      }
    }
    if (result.remarkCodes.length) {
      process.stdout.write(`Remarks: ${result.remarkCodes.join(', ')}\n`);
    }
  }
  return result.balanced ? 0 : 1;
}

process.exitCode = main(process.argv.slice(2));
