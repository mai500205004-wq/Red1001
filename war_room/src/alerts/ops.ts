import { bulkUpsert } from './alert.state';
import { Alert } from './alert.types';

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
  try {
    const res = await fetch('/api/intel');
    const data = await res.json();

    if (Array.isArray(data)) {
      return data.map((item: any) => ({
        id: item.id,
        timestamp: new Date().getTime(),
        message: item.msg ?? item.message ?? '',
        severity: item.type === 'ALERT' || item.type === 'WARFARE' || item.severity === 'critical' ? 'critical' :
                  item.type === 'AI' || item.type === 'STRATEGY' || item.severity === 'warning' ? 'warning' : 'info'
      }));
    }

    return [];
  } catch (err) {
    console.error('Failed to fetch intel:', err);
    return [];
  }
};
