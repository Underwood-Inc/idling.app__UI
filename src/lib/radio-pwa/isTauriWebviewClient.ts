/** True when the document runs inside a Tauri webview (Idling Radio desktop). */
export function isTauriWebviewClient(): boolean {
  return typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;
}