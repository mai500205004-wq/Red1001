"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.runRegression = void 0;
const ops_1 = require("./ops");
const legacyPayload = [{ id: 'legacy-1', msg: 'Legacy intel', type: 'WARFARE' }];
const fusionPayload = { alerts: [{ id: 'fusion-1', message: 'Fusion intel', severity: 'critical' }] };
const runRegression = async () => {
    const originalFetch = globalThis.fetch;
    globalThis.fetch = async () => ({
        ok: true,
        json: async () => legacyPayload,
    });
    const legacyAlerts = await (0, ops_1.fetchIntel)();
    globalThis.fetch = async () => ({
        ok: true,
        json: async () => fusionPayload,
    });
    const fusionAlerts = await (0, ops_1.fetchIntel)();
    globalThis.fetch = originalFetch ?? (async () => ({ ok: false }));
    return { legacyAlerts, fusionAlerts };
};
exports.runRegression = runRegression;
