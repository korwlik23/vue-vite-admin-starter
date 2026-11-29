import { onMounted, ref } from "vue";

import { useI18n } from "@/i18n/i18n";
import {
  enqueueOperationJob, listOperationJobs, retryOperationJob, type OperationJob,
} from "@/modules/operations/api/jobs.client";
import type { APIClient } from "@/shared/api/client";
import { safeError } from "@/shared/api/errors";
import { useMutationState } from "@/shared/composables/useMutationState";

/** Durable jobs: list, queue one, and send a failed one back to the queue. */
export function useJobQueue(client: APIClient) {
  const { t } = useI18n();
  const jobs = ref<OperationJob[]>([]);
  const loading = ref(true);
  const error = ref("");
  const mutation = useMutationState();

  async function load(): Promise<void> {
    loading.value = true;
    error.value = "";
    try {
      jobs.value = await listOperationJobs(client);
    } catch (cause) {
      error.value = safeError(cause).message;
    } finally {
      loading.value = false;
    }
  }

  async function enqueue(name: string, payloadText: string): Promise<boolean> {
    const payload = parsePayload(payloadText);
    if (!payload) {
      mutation.error.value = t("jobs.error.payload");
      mutation.notice.value = "";
      return false;
    }
    const trimmed = name.trim();
    const created = await mutation.run("new", () => enqueueOperationJob(client, trimmed, payload),
      t("jobs.enqueue.done", { name: trimmed }));
    if (created) jobs.value = [created, ...jobs.value];
    return created !== undefined;
  }

  async function retry(job: OperationJob): Promise<void> {
    const done = await mutation.run(job.id, async () => {
      await retryOperationJob(client, job.id);
      return true;
    }, t("jobs.retry.done", { name: job.name }));
    // The API answers 204 with no body; read the list so state, attempts and time come from the server.
    if (done) await reloadQuietly();
  }

  async function reloadQuietly(): Promise<void> {
    try {
      jobs.value = await listOperationJobs(client);
    } catch (cause) {
      mutation.error.value = safeError(cause).message;
    }
  }

  onMounted(() => void load());

  return { jobs, loading, error, mutation, load, enqueue, retry };
}

/** The API stores the payload as a JSON object; arrays, strings and null are refused here, not by the server. */
function parsePayload(text: string): Record<string, unknown> | undefined {
  try {
    const value: unknown = JSON.parse(text.trim() === "" ? "{}" : text);
    return typeof value === "object" && value !== null && !Array.isArray(value)
      ? value as Record<string, unknown>
      : undefined;
  } catch {
    return undefined;
  }
}
