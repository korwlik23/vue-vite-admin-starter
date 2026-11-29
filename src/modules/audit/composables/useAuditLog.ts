import { onMounted, reactive, ref } from "vue";

import { listAuditEvents, type AuditEvent, type AuditEventQuery } from "@/modules/audit/api/events.client";
import type { APIClient } from "@/shared/api/client";
import { safeError } from "@/shared/api/errors";

const pageSize = 50;

/**
 * Cursor-paged audit events. "Load more" keeps the filters that produced the first page,
 * even if the filter fields were edited since, so pages never mix two different queries.
 */
export function useAuditLog(client: APIClient) {
  const events = ref<AuditEvent[]>([]);
  const filter = reactive({ action: "", actorID: "" });
  const applied = ref<AuditEventQuery>({});
  const nextCursor = ref<string>();
  const loading = ref(true);
  const loadingMore = ref(false);
  const error = ref("");
  const moreError = ref("");

  async function apply(): Promise<void> {
    const query: AuditEventQuery = {};
    if (filter.action.trim()) query.action = filter.action.trim();
    if (filter.actorID.trim()) query.actorID = filter.actorID.trim();
    applied.value = query;
    loading.value = true;
    error.value = "";
    moreError.value = "";
    try {
      const result = await listAuditEvents(client, { ...query, limit: pageSize });
      events.value = result.items;
      nextCursor.value = result.next_cursor ?? undefined;
    } catch (cause) {
      error.value = safeError(cause).message;
    } finally {
      loading.value = false;
    }
  }

  async function loadMore(): Promise<void> {
    if (!nextCursor.value || loadingMore.value) return;
    loadingMore.value = true;
    moreError.value = "";
    try {
      const result = await listAuditEvents(client, { ...applied.value, cursor: nextCursor.value, limit: pageSize });
      events.value = [...events.value, ...result.items];
      nextCursor.value = result.next_cursor ?? undefined;
    } catch (cause) {
      moreError.value = safeError(cause).message;
    } finally {
      loadingMore.value = false;
    }
  }

  onMounted(() => void apply());

  return { events, filter, nextCursor, loading, loadingMore, error, moreError, apply, loadMore };
}
