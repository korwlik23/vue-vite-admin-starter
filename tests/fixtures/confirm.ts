import { flushPromises } from "@vue/test-utils";

import { useConfirm } from "@/shared/composables/useConfirm";

/** Answers the open confirmation the way UiConfirmHost would, and returns what it asked. */
export async function answerConfirm(accepted: boolean): Promise<{ title: string; description: string }> {
  const { request, open, answer } = useConfirm();
  if (!open.value || !request.value) throw new Error("Nothing asked for confirmation");
  const { title, description } = request.value;
  answer(accepted);
  await flushPromises();
  return { title, description };
}
