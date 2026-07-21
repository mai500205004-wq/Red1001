"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.bulkUpsert = exports.initialState = void 0;
const alertComparator = (a, b) => b.timestamp - a.timestamp;
exports.initialState = {
    alerts: [],
    lastUpdated: Date.now(),
};
const bulkUpsert = (state, incoming) => {
    // 1. Deduplication using Map (O(n))
    const map = new Map(state.alerts.map(a => [a.id, a]));
    // 2. Insert/Update new items
    incoming.forEach(a => map.set(a.id, a));
    // 3. Sort (O(n log n))
    const sortedAlerts = Array.from(map.values()).sort(alertComparator);
    return {
        ...state,
        alerts: sortedAlerts,
        lastUpdated: Date.now(),
    };
};
exports.bulkUpsert = bulkUpsert;
