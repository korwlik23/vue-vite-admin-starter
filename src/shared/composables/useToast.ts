import { readonly, ref } from "vue";

export type ToastVariant = "info" | "success" | "warning" | "danger";

export interface Toast {
  id: number;
  title: string;
  description?: string | undefined;
  variant: ToastVariant;
}

const lifetime = 5_000;
const toasts = ref<Toast[]>([]);
const timers = new Map<number, ReturnType<typeof setTimeout>>();
let nextID = 1;

function dismiss(id: number): void {
  clearTimeout(timers.get(id));
  timers.delete(id);
  toasts.value = toasts.value.filter((toast) => toast.id !== id);
}

/** Errors stay until dismissed, so nobody misses why something failed. */
function startTimer(toast: Toast): void {
  if (toast.variant === "danger") return;
  clearTimeout(timers.get(toast.id));
  timers.set(toast.id, setTimeout(() => dismiss(toast.id), lifetime));
}

/** Short messages in the corner of the screen. UiToaster, mounted once in App.vue, renders them. */
export function useToast() {
  function show(input: { title: string; description?: string; variant?: ToastVariant }): number {
    const toast: Toast = { id: nextID++, title: input.title, description: input.description, variant: input.variant ?? "info" };
    toasts.value = [...toasts.value, toast];
    startTimer(toast);
    return toast.id;
  }

  /** Called while someone is pointing at or focused on a message, so it does not vanish as they read it. */
  function pause(): void {
    for (const timer of timers.values()) clearTimeout(timer);
  }

  function resume(): void {
    for (const toast of toasts.value) startTimer(toast);
  }

  function clear(): void {
    for (const toast of [...toasts.value]) dismiss(toast.id);
  }

  return { toasts: readonly(toasts), show, dismiss, pause, resume, clear };
}
