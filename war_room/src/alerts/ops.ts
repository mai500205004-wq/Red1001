import { bulkUpsert } from './alert.state';
import { Alert } from './alert.types';

const normalizeSeverity = (value?: string) => {
  const normalized = value?.toLowerCase();

  if (normalized === 'critical' || normalized === 'warfare' || normalized === 'alert') {
    return 'critical' as const;
  }

  if (normalized === 'warning' || normalized === 'strategy' || normalized === 'ai') {
    return 'warning' as const;
  }

  return 'info' as const;
};

const normalizeAlerts = (data: any, fallbackSource: string): Alert[] => {
  if (Array.isArray(data)) {
    return data.map((item: any, index: number) => ({
      id: item.id ?? `${fallbackSource}-${index}`,
      timestamp: item.timestamp ?? new Date().getTime(),
      message: item.msg ?? item.message ?? item.text ?? '',
      severity: normalizeSeverity(item.severity ?? item.type),
      metadata: { source: fallbackSource, raw: item },
    }));
  }

  if (data && typeof data === 'object') {
    const payload = data as Record<string, any>;
    const candidateAlerts = Array.isArray(payload.alerts)
      ? payload.alerts
      : Array.isArray(payload.items)
        ? payload.items
        : Array.isArray(payload.intel)
          ? payload.intel
          : [];

    if (candidateAlerts.length > 0) {
      return candidateAlerts.map((item: any, index: number) => ({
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

export const createAlertManager = (dispatch: Function) => {
  let buffer: Alert[] = [];
  let timeoutId: any = null;

  return {
    push: (alert: Alert) => {
      buffer.push(alert);

      if (timeoutId) return;

      timeoutId = setTimeout(() => {
        dispatch((prevState: any) => bulkUpsert(prevState, buffer));
        buffer = [];
        timeoutId = null;
      }, 200);
    }
  };
};

export const fetchIntel = async (): Promise<Alert[]> => {
  const endpoints = ['/api/fusion/alerts', '/api/intel'];

  for (const endpoint of endpoints) {
    try {
      const res = await fetch(endpoint);
      if (!res.ok) continue;

      const data = await res.json();
      const alerts = normalizeAlerts(data, endpoint);
      if (alerts.length > 0) {
        return alerts;
      }
    } catch (err) {
      console.error(`Failed to fetch intel from ${endpoint}:`, err);
    }
  }

  return [];
};
