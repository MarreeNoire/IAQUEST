export type ErrorToast = { id: number; message: string };

const listeners = new Set<() => void>();
const lastSeen = new Map<string, number>();
const EMPTY: ErrorToast[] = [];
const DISMISS_MS = 8000;
const DEDUPE_MS = 15000;
const MAX_TOASTS = 3;
const NETWORK_MESSAGE = "Le serveur ne répond pas. Vérifie ta connexion, puis réessaie.";
const UNEXPECTED_MESSAGE = "Une erreur inattendue est survenue. Tu peux réessayer.";

let toasts: ErrorToast[] = [];
let nextId = 1;

function emit() {
  listeners.forEach((listener) => listener());
}

export function getErrorToasts() {
  return toasts;
}

export function getServerErrorToasts() {
  return EMPTY;
}

export function subscribeToErrorToasts(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function dismissToast(id: number) {
  if (!toasts.some((toast) => toast.id === id)) return;
  toasts = toasts.filter((toast) => toast.id !== id);
  emit();
}

export function reportErrorToast(message: string) {
  if (typeof window === "undefined") return;
  const text = message.trim();
  if (!text) return;
  const now = Date.now();
  const seen = lastSeen.get(text);
  if (seen !== undefined && now - seen < DEDUPE_MS) return;
  lastSeen.set(text, now);
  const id = nextId++;
  toasts = [...toasts, { id, message: text }].slice(-MAX_TOASTS);
  emit();
  window.setTimeout(() => dismissToast(id), DISMISS_MS);
}

function isAbort(reason: unknown) {
  return reason instanceof DOMException && reason.name === "AbortError";
}

async function readErrorMessage(response: Response) {
  try {
    const payload: unknown = await response.clone().json();
    if (payload && typeof payload === "object" && "error" in payload) {
      const message = (payload as { error?: unknown }).error;
      if (typeof message === "string" && message.trim()) return message;
    }
  } catch {
    // Réponse sans JSON : on garde le message générique.
  }
  return "";
}

let installed = false;

export function installGlobalErrorReporting() {
  if (installed || typeof window === "undefined") return;
  installed = true;

  const nativeFetch = window.fetch.bind(window);
  window.fetch = async (input, init) => {
    try {
      const response = await nativeFetch(input, init);
      if (!response.ok) {
        const message = await readErrorMessage(response);
        reportErrorToast(message || `La requête a échoué (erreur ${response.status}).`);
      }
      return response;
    } catch (reason) {
      if (!isAbort(reason)) reportErrorToast(NETWORK_MESSAGE);
      throw reason;
    }
  };

  window.addEventListener("unhandledrejection", (event) => {
    if (isAbort(event.reason)) return;
    console.error(event.reason);
    reportErrorToast(UNEXPECTED_MESSAGE);
  });

  window.addEventListener("error", (event) => {
    if (!event.error) return;
    console.error(event.error);
    reportErrorToast(UNEXPECTED_MESSAGE);
  });
}
