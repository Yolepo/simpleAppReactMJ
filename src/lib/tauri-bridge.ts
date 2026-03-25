import { invoke as tauriInvoke } from "@tauri-apps/api/core";
import { listen as tauriListen, type EventCallback, type UnlistenFn } from "@tauri-apps/api/event";

declare global {
  interface Window {
    /** Intercepteur IPC injecté par Playwright via addInitScript. */
    __playwrightIPC__?: (cmd: string, args?: Record<string, unknown>) => unknown;
  }
}

/**
 * Wrapper autour de `invoke` Tauri compatible avec les deux contextes :
 * - Mode test Playwright : utilise window.__playwrightIPC__
 * - Mode standalone (app Tauri autonome) : utilise le IPC natif
 * - Mode iframe (embarqué dans le portail) : utilise le bridge postMessage
 */
export function invoke<T>(cmd: string, args?: Record<string, unknown>): Promise<T> {
  if (window.__playwrightIPC__) {
    return Promise.resolve(window.__playwrightIPC__(cmd, args) as T);
  }
  if (window.parent !== window) {
    return new Promise((resolve, reject) => {
      const id = Math.random().toString(36).slice(2);
      const handler = (event: MessageEvent) => {
        if (event.data?.type === "tauri-bridge-result" && event.data.id === id) {
          window.removeEventListener("message", handler);
          if (event.data.error) reject(new Error(event.data.error));
          else resolve(event.data.result as T);
        }
      };
      window.addEventListener("message", handler);
      window.parent.postMessage({ type: "tauri-bridge-invoke", id, cmd, args: args ?? {} }, "*");
    });
  }
  return tauriInvoke<T>(cmd, args);
}

/**
 * Wrapper autour de `listen` Tauri compatible avec les deux contextes :
 * - Mode test Playwright : retourne un unlisten no-op (pas d'événements Tauri réels)
 * - Mode standalone : utilise l'IPC natif
 * - Mode iframe : relaie les événements via le bridge postMessage du portail
 */
export function listen<T>(eventName: string, callback: EventCallback<T>): Promise<UnlistenFn> {
  if (window.__playwrightIPC__) {
    return Promise.resolve(() => {});
  }
  if (window.parent !== window) {
    return new Promise((resolve, reject) => {
      const subId = Math.random().toString(36).slice(2);

      const handler = (event: MessageEvent) => {
        const data = event.data ?? {};
        if (data.subId !== subId) return;

        if (data.type === "tauri-bridge-listen-ok") {
          resolve(() => {
            window.removeEventListener("message", handler);
            window.parent.postMessage({ type: "tauri-bridge-unlisten", subId }, "*");
          });
        } else if (data.type === "tauri-bridge-listen-error") {
          window.removeEventListener("message", handler);
          reject(new Error(data.error));
        } else if (data.type === "tauri-bridge-event") {
          callback({ payload: data.payload } as Parameters<EventCallback<T>>[0]);
        }
      };

      window.addEventListener("message", handler);
      window.parent.postMessage({ type: "tauri-bridge-listen", subId, eventName }, "*");
    });
  }
  return tauriListen<T>(eventName, callback);
}
