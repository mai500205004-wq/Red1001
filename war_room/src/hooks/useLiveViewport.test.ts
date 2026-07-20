import test from 'node:test';
import assert from 'node:assert/strict';

import { calculateReconnectDelay, createLiveViewportController, normalizeFramePayload } from './useLiveViewport.ts';

class FakeSocket {
  public readyState = 0;
  public onopen: (() => void) | null = null;
  public onmessage: ((event: { data: unknown }) => void) | null = null;
  public onerror: (() => void) | null = null;
  public onclose: (() => void) | null = null;
  public closeCalls = 0;

  close() {
    this.closeCalls += 1;
    this.readyState = 3;
  }

  emitOpen() {
    this.readyState = 1;
    this.onopen?.();
  }

  emitMessage(data: unknown) {
    this.onmessage?.({ data });
  }

  emitError() {
    this.onerror?.();
  }

  emitClose() {
    this.onclose?.();
  }
}

test('normalizes screen frame payloads and caps reconnect delay', () => {
  assert.equal(normalizeFramePayload({ type: 'SCREEN_FRAME', data: 'abc123' }), 'data:image/jpeg;base64,abc123');
  assert.equal(normalizeFramePayload(JSON.stringify({ type: 'SCREEN_FRAME', data: 'abc123' })), 'data:image/jpeg;base64,abc123');
  assert.equal(normalizeFramePayload('raw-frame'), 'raw-frame');
  assert.equal(normalizeFramePayload({ type: 'OTHER', data: 'abc123' }), null);
  assert.equal(calculateReconnectDelay(1, 500, 4000), 500);
  assert.equal(calculateReconnectDelay(3, 500, 4000), 2000);
  assert.equal(calculateReconnectDelay(8, 500, 4000), 4000);
});

test('transitions through connecting, live, and reconnecting states', async () => {
  const firstSocket = new FakeSocket();
  const secondSocket = new FakeSocket();
  const sockets = [firstSocket, secondSocket];
  const states: string[] = [];

  const controller = createLiveViewportController({
    createSocket: () => sockets.shift() ?? new FakeSocket(),
    onStatusChange: (status) => states.push(status),
    reconnectBaseDelayMs: 0,
    reconnectMaxDelayMs: 0,
  });

  controller.connect();
  firstSocket.emitOpen();
  firstSocket.emitClose();

  await new Promise((resolve) => setTimeout(resolve, 10));

  secondSocket.emitOpen();

  assert.ok(states.includes('CONNECTING'));
  assert.ok(states.includes('LIVE'));
  assert.ok(states.includes('RECONNECTING'));
  assert.ok(states.indexOf('RECONNECTING') < states.lastIndexOf('LIVE'));
  controller.disconnect();
});
