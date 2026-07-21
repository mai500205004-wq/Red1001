import { useEffect, useMemo, useRef, useState } from 'react';

export type LiveViewportStatus = 'CONNECTING' | 'LIVE' | 'RECONNECTING' | 'OFFLINE';

export interface LiveViewportFramePayload {
  type?: string;
  data?: string;
}

export interface UseLiveViewportOptions {
  agentId: string;
  reconnectBaseDelayMs?: number;
  reconnectMaxDelayMs?: number;
  createSocket?: () => WebSocket | null;
  onStatusChange?: (status: LiveViewportStatus) => void;
  onReconnectAttemptChange?: (attempt: number) => void;
}

export interface UseLiveViewportResult {
  status: LiveViewportStatus;
  frame: string | null;
  fps: number;
  reconnectAttempt: number;
}

export const calculateReconnectDelay = (attempt: number, base: number, max: number) => {
  if (base <= 0) return 0;
  return Math.min(base * 2 ** (attempt - 1), max || base * 2 ** (attempt - 1));
};

export const normalizeFramePayload = (payload: unknown) => {
  if (typeof payload === 'string') {
    try {
      const parsed = JSON.parse(payload);
      const normalized = normalizeFramePayload(parsed);
      if (normalized !== null) {
        return normalized;
      }
    } catch {
      return payload;
    }

    return payload;
  }

  if (payload && typeof payload === 'object') {
    const record = payload as Record<string, unknown>;
    if (record.type === 'SCREEN_FRAME' && typeof record.data === 'string') {
      return `data:image/jpeg;base64,${record.data}`;
    }
  }

  return null;
};

export const createLiveViewportController = ({
  createSocket,
  onStatusChange,
  onReconnectAttemptChange,
  reconnectBaseDelayMs = 1000,
  reconnectMaxDelayMs = 4000,
}: Omit<UseLiveViewportOptions, 'agentId'> & { createSocket: () => WebSocket | null }) => {
  let socket: WebSocket | null = null;
  let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  let reconnectAttempt = 0;
  let active = false;
  let status: LiveViewportStatus = 'CONNECTING';
  let reconnectScheduled = false;

  const updateStatus = (nextStatus: LiveViewportStatus) => {
    status = nextStatus;
    onStatusChange?.(nextStatus);
  };

  const updateReconnectAttempt = (attempt: number) => {
    reconnectAttempt = attempt;
    onReconnectAttemptChange?.(attempt);
  };

  const clearTimer = () => {
    if (reconnectTimer) {
      clearTimeout(reconnectTimer);
      reconnectTimer = null;
    }
    reconnectScheduled = false;
  };

  const cleanupSocket = () => {
    if (socket) {
      socket.onopen = null;
      socket.onmessage = null;
      socket.onerror = null;
      socket.onclose = null;
      socket.close();
      socket = null;
    }
  };

  const connect = (fromReconnect = false) => {
    active = true;
    clearTimer();
    cleanupSocket();

    if (!fromReconnect) {
      updateStatus('CONNECTING');
    }

    const nextSocket = createSocket();
    if (!nextSocket) {
      active = false;
      updateStatus('OFFLINE');
      return;
    }

    socket = nextSocket;

    socket.onopen = () => {
      clearTimer();
      updateReconnectAttempt(0);
      updateStatus('LIVE');
    };

    socket.onmessage = (event) => {
      const normalized = normalizeFramePayload(event.data);
      if (normalized) {
        // consumed by the hook consumer
        void normalized;
      }
    };

    socket.onerror = () => {
      if (active) {
        updateStatus('RECONNECTING');
        scheduleReconnect();
      }
    };

    socket.onclose = () => {
      if (active) {
        updateStatus('RECONNECTING');
        scheduleReconnect();
      }
    };
  };

  const scheduleReconnect = () => {
    if (reconnectScheduled) {
      return;
    }

    reconnectScheduled = true;
    const nextAttempt = reconnectAttempt + 1;
    updateReconnectAttempt(nextAttempt);
    const delay = calculateReconnectDelay(nextAttempt, reconnectBaseDelayMs, reconnectMaxDelayMs);
    updateStatus('RECONNECTING');
    reconnectTimer = setTimeout(() => {
      reconnectTimer = null;
      reconnectScheduled = false;
      connect(true);
    }, delay);
  };

  const disconnect = () => {
    active = false;
    clearTimer();
    cleanupSocket();
    updateReconnectAttempt(0);
    updateStatus('OFFLINE');
  };

  return { connect, disconnect, getStatus: () => status };
};

export const useLiveViewport = ({ agentId, reconnectBaseDelayMs = 1000, reconnectMaxDelayMs = 4000, createSocket, onStatusChange }: UseLiveViewportOptions): UseLiveViewportResult => {
  const [status, setStatus] = useState<LiveViewportStatus>('CONNECTING');
  const [frame, setFrame] = useState<string | null>(null);
  const [fps, setFps] = useState(0);
  const [reconnectAttempt, setReconnectAttempt] = useState(0);
  const framesReceived = useRef(0);
  const lastTime = useRef(Date.now());
  const socketRef = useRef<WebSocket | null>(null);

  const controller = useMemo(() => createLiveViewportController({
    createSocket: () => {
      const wsProto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const socket = createSocket ? createSocket() : new WebSocket(`${wsProto}//${window.location.host}/api/hive/stream/${agentId}`);
      socketRef.current = socket;
      return socket;
    },
    onStatusChange: (nextStatus) => {
      setStatus(nextStatus);
      onStatusChange?.(nextStatus);
    },
    onReconnectAttemptChange: (attempt) => setReconnectAttempt(attempt),
    reconnectBaseDelayMs,
    reconnectMaxDelayMs,
  }), [agentId, createSocket, reconnectBaseDelayMs, reconnectMaxDelayMs, onStatusChange]);

  useEffect(() => {
    controller.connect();
    return () => controller.disconnect();
  }, [controller, agentId]);

  useEffect(() => {
    const socket = socketRef.current;
    if (!socket) return;

    const handleMessage = (event: MessageEvent) => {
      const normalized = normalizeFramePayload(event.data);
      if (normalized) {
        setFrame(normalized);
        framesReceived.current += 1;
        const now = Date.now();
        if (now - lastTime.current >= 1000) {
          setFps(framesReceived.current);
          framesReceived.current = 0;
          lastTime.current = now;
        }
      }
    };

    socket.onmessage = handleMessage;

    return () => {
      if (socketRef.current === socket) {
        socket.onmessage = null;
      }
    };
  }, [status, agentId]);

  return { status, frame, fps, reconnectAttempt };
};
