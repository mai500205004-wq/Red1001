import { fetchIntel } from './ops';

const legacyPayload = [{ id: 'legacy-1', msg: 'Legacy intel', type: 'WARFARE' }];
const fusionPayload = { alerts: [{ id: 'fusion-1', message: 'Fusion intel', severity: 'critical' }] };

export const runRegression = async () => {
  const originalFetch = (globalThis as typeof globalThis & { fetch?: typeof fetch }).fetch;

  (globalThis as typeof globalThis & { fetch: typeof fetch }).fetch = async () => ({
    ok: true,
    json: async () => legacyPayload,
  } as Response);
  const legacyAlerts = await fetchIntel();

  (globalThis as typeof globalThis & { fetch: typeof fetch }).fetch = async () => ({
    ok: true,
    json: async () => fusionPayload,
  } as Response);
  const fusionAlerts = await fetchIntel();

  (globalThis as typeof globalThis & { fetch: typeof fetch }).fetch = originalFetch ?? (async () => ({ ok: false } as Response));

  return { legacyAlerts, fusionAlerts };
};
