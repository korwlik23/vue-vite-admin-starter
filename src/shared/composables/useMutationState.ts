import { ref } from "vue";

import { safeError } from "@/shared/api/errors";

/**
 * One pending write at a time per screen, with a success notice and a safe error message.
 * `busy` holds the key of the running action (a row ID, "new", "seo"…) so the right button shows progress.
 */
export function useMutationState() {
  const busy = ref("");
  const error = ref("");
  const notice = ref("");

  async function run<T>(key: string, action: () => Promise<T>, success: string): Promise<T | undefined> {
    if (busy.value) return undefined;
    busy.value = key;
    error.value = "";
    notice.value = "";
    try {
      const result = await action();
      notice.value = success;
      return result;
    } catch (cause) {
      error.value = safeError(cause).message;
      return undefined;
    } finally {
      busy.value = "";
    }
  }

  return { busy, error, notice, run };
}

/** Browser confirm that stays harmless where no dialog exists (tests, embedded views). */
export function confirmAction(message: string): boolean {
  return typeof globalThis.confirm !== "function" || globalThis.confirm(message);
}
