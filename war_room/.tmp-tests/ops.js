"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.fetchIntel = exports.createAlertManager = void 0;
const alert_state_1 = require("./alert.state");
const normalizeSeverity = (value) => {
    const normalized = value?.toLowerCase();
    if (normalized === 'critical' || normalized === 'warfare' || normalized === 'alert') {
        return 'critical';
    }
    if (normalized === 'warning' || normalized === 'strategy' || normalized === 'ai') {
        return 'warning';
    }
    return 'info';
};
const normalizeAlerts = (data, fallbackSource) => {
    if (Array.isArray(data)) {
        return data.map((item, index) => ({
            id: item.id ?? `${fallbackSource}-${index}`,
            timestamp: item.timestamp ?? new Date().getTime(),
            message: item.msg ?? item.message ?? item.text ?? '',
            severity: normalizeSeverity(item.severity ?? item.type),
            metadata: { source: fallbackSource, raw: item },
        }));
    }
    if (data && typeof data === 'object') {
        const payload = data;
        const candidateAlerts = Array.isArray(payload.alerts)
            ? payload.alerts
            : Array.isArray(payload.items)
                ? payload.items
                : Array.isArray(payload.intel)
                    ? payload.intel
                    : [];
        if (candidateAlerts.length > 0) {
            return candidateAlerts.map((item, index) => ({
                id: item.id ?? `${fallbackSource}-${index}`,
                timestamp: item.timestamp ?? new Date().getTime(),
                message: item.msg ?? item.message ?? item.text ?? '',
                severity: normalizeSeverity(item.severity ?? item.type),
                metadata: { source: fallbackSource, raw: item },
            }));
        }
        if (payload.id || payload.message || payload.msg || payload.text) {
            return [{
                    id: payload.id ?? `${fallbackSource}-single`,
                    timestamp: payload.timestamp ?? new Date().getTime(),
                    message: payload.msg ?? payload.message ?? payload.text ?? '',
                    severity: normalizeSeverity(payload.severity ?? payload.type),
                    metadata: { source: fallbackSource, raw: payload },
                }];
        }
    }
    return [];
};
const createAlertManager = (dispatch) => {
    let buffer = [];
    let timeoutId = null;
    return {
        push: (alert) => {
            buffer.push(alert);
            if (timeoutId)
                return;
            timeoutId = setTimeout(() => {
                dispatch((prevState) => (0, alert_state_1.bulkUpsert)(prevState, buffer));
                buffer = [];
                timeoutId = null;
            }, 200);
        }
    };
};
exports.createAlertManager = createAlertManager;
const fetchIntel = async () => {
    const endpoints = ['/api/fusion/alerts', '/api/intel'];
    for (const endpoint of endpoints) {
        try {
            const res = await fetch(endpoint);
            if (!res.ok)
                continue;
            const data = await res.json();
            const alerts = normalizeAlerts(data, endpoint);
            if (alerts.length > 0) {
                return alerts;
            }
        }
        catch (err) {
            console.error(`Failed to fetch intel from ${endpoint}:`, err);
        }
    }
    return [];
};
exports.fetchIntel = fetchIntel;
