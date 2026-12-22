import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const CLI = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../bin/cli.mjs');

function runCli(args, input) {
  return spawnSync(process.execPath, [CLI, ...args], {encoding: 'utf8', input});
}

test('CLI looks up CO-45 in JSON mode', () => {
  const res = runCli(['--lookup', 'CO-45', '--json']);
  assert.equal(res.status, 0);
  const parsed = JSON.parse(res.stdout);
  assert.ok(parsed.entries.some(([k]) => k === 'CARC 45'));
});

test('CLI parses synthetic sample excerpt with BigInt-safe JSON', () => {
  const res = runCli(['--sample', '--json']);
  assert.equal(res.status, 0);
  const parsed = JSON.parse(res.stdout);
  assert.equal(parsed.balanced, true);
  assert.equal(parsed.checks[0].billed, '18000');
  assert.deepEqual(parsed.remarkCodes, ['N130']);
});

test('CLI reads unbalanced excerpt from stdin and exits 1', () => {
  const unbalanced = 'CLP*DEMO*1*180*112*18~\nSVC*HC:97110*180*112~\nCAS*CO*45*49.99~\nCAS*PR*2*18~\n';
  const res = runCli(['-', '--json'], unbalanced);
  assert.equal(res.status, 1);
  const parsed = JSON.parse(res.stdout);
  assert.equal(parsed.balanced, false);
});
