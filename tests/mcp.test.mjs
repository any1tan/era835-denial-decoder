import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import path from 'node:path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const mcpBin = path.join(__dirname, '..', 'bin', 'era835-mcp.mjs');

function runMcp(messages) {
  const input = messages.map((m) => JSON.stringify(m)).join('\n') + '\n';
  const res = spawnSync(process.execPath, [mcpBin], {input, encoding: 'utf8'});
  assert.equal(res.status, 0, res.stderr);
  return res.stdout
    .trim()
    .split('\n')
    .filter(Boolean)
    .map((line) => JSON.parse(line));
}

test('MCP initialize, tools/list, and tools/call work offline over stdio', () => {
  const responses = runMcp([
    {jsonrpc: '2.0', id: 1, method: 'initialize', params: {protocolVersion: '2024-11-05', capabilities: {}, clientInfo: {name: 'test', version: '1.0'}}},
    {jsonrpc: '2.0', method: 'notifications/initialized'},
    {jsonrpc: '2.0', id: 2, method: 'tools/list', params: {}},
    {jsonrpc: '2.0', id: 3, method: 'tools/call', params: {name: 'explain_carc_rarc_code', arguments: {code: 'CO-45'}}},
    {jsonrpc: '2.0', id: 4, method: 'tools/call', params: {name: 'parse_x12_835_denials', arguments: {edi_text: 'SAMPLE'}}}
  ]);

  assert.equal(responses.length, 4);
  assert.equal(responses[0].result.protocolVersion, '2024-11-05');
  assert.equal(responses[1].result.tools.length, 2);

  const carc = JSON.parse(responses[2].result.content[0].text);
  assert.equal(carc.entries.length, 2);
  assert.equal(carc.entries[0].key, 'CO');

  const parsed = JSON.parse(responses[3].result.content[0].text);
  assert.equal(parsed.balanced, true);
  assert.equal(parsed.privacy_mode, 'local_stdio_zero_network_zero_phi_retention');
  assert.ok(parsed.adjustments.length >= 1);
});
