import { readonly, ref } from "vue";

export interface ConfirmRequest {
  title: string;
  /** What will happen, in one sentence. */
  description: string;
  /** The action itself ("Delete"), never just "OK". */
  confirmLabel: string;
  /** Only when "Cancel" could be read as the action itself, as in cancelling a booking. */
  cancelLabel?: string;
  destructive?: boolean;
}

const request = ref<ConfirmRequest>();
const open = ref(false);
let settle: ((accepted: boolean) => void) | undefined;

function answer(accepted: boolean): void {
  open.value = false;
  settle?.(accepted);
  settle = undefined;
}

/** Asks in a dialog and resolves to true only when the person accepts. UiConfirmHost, mounted once in App.vue, shows it. */
export function askConfirm(next: ConfirmRequest): Promise<boolean> {
  answer(false);
  request.value = next;
  open.value = true;
  return new Promise((resolve) => { settle = resolve; });
}

/** For the host, the router and tests; screens only need askConfirm. */
export function useConfirm() {
  return { request: readonly(request), open: readonly(open), answer };
}
