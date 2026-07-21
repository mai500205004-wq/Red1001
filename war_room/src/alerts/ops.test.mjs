import assert from 'node:assert/strict';
import test from 'node:test';
import { fetchIntel } from '../alerts/ops.ts';

test('normalizes legacy intel payloads', async () => {
  global.fetch = async () => ({
    ok: true,
      { id: 'legacy-1', msg: 'Legacy intel', type: 'WARFARE' },
    ],
  });

  const alerts = await fetchIntel();

  assert.equal(alerts.length, 1);
  assert.equal(alerts[0].message, 'Legacy intel');
  assert.equal(alerts[0].severity, 'critical');
});

test('normalizes fusion alert payloads', async () => {
  global.fetch = async () => ({
    ok: true,
    json: async () => ({
      alerts: [
        { id: 'fusion-001', message: 'Fusion stream matched a signal', severity: 'critical' },
      ],
    }),
  });

  const alerts = await fetchIntel();

  assert.equal(alerts.length, 1);
  assert.equal(alerts[0].id, 'fusion-001');
  assert.equal(alerts[0].message, 'Fusion stream matched a signal');
  assert.equal(alerts[0].severity, 'critical');
});
