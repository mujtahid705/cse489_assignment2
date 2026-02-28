// simple event-based broadcast system (mimics Android BroadcastReceiver)

type Listener = (data: { message: string }) => void;

const listeners = new Map<string, Set<Listener>>();

// register a receiver for an action
export function registerReceiver(action: string, listener: Listener) {
  if (!listeners.has(action)) {
    listeners.set(action, new Set());
  }
  listeners.get(action)!.add(listener);
}

// unregister a receiver
export function unregisterReceiver(action: string, listener: Listener) {
  listeners.get(action)?.delete(listener);
}

// send a broadcast with an intent action + data
export function sendBroadcast(action: string, data: { message: string }) {
  const receivers = listeners.get(action);
  if (!receivers) return;
  receivers.forEach((fn) => fn(data));
}

// action constant
export const ACTION_CUSTOM_MESSAGE = "com.cse489.CUSTOM_BROADCAST";
