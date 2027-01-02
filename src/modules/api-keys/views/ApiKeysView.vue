<script setup lang="ts">
import { computed, onMounted, ref } from "vue";

import { useI18n } from "@/i18n/i18n";
import {
  createAPIKey,
  grantableScopes,
  listAPIKeys,
  revokeAPIKey,
  type APIKey,
  type APIKeyCreateRequest,
} from "@/modules/api-keys/api/api-keys.client";
import CreateApiKeyForm from "@/modules/api-keys/components/CreateApiKeyForm.vue";
import NewTokenNotice from "@/modules/api-keys/components/NewTokenNotice.vue";
import { getEffectivePermissions } from "@/modules/authorization/api/permissions.client";
import type { APIClient } from "@/shared/api/client";
import { safeError } from "@/shared/api/errors";
import MutationNotices from "@/shared/components/feedback/MutationNotices.vue";
import ScreenState from "@/shared/components/feedback/ScreenState.vue";
import { UiBadge, UiButton, UiCard, UiEmptyState, UiPage, UiPageHeader } from "@/shared/components/ui";
import { askConfirm } from "@/shared/composables/useConfirm";
import { useMutationState } from "@/shared/composables/useMutationState";

/** The signed-in user's own API keys: create (token shown once), list and revoke. */
const props = defineProps<{ client: APIClient }>();

const { t } = useI18n();
const keys = ref<APIKey[]>([]);
const scopes = ref<string[]>([]);
const token = ref("");
const loading = ref(true);
const error = ref("");
const mutation = useMutationState();
const ordered = computed(() => [...keys.value].sort((a, b) => b.created_at.localeCompare(a.created_at)));

onMounted(() => void load());

async function load(): Promise<void> {
  loading.value = true;
  error.value = "";
  try {
    const [list, effective] = await Promise.all([listAPIKeys(props.client), getEffectivePermissions(props.client)]);
    keys.value = list;
    scopes.value = grantableScopes(effective.permissions);
  } catch (cause) {
    error.value = safeError(cause).message;
  } finally {
    loading.value = false;
  }
}

async function create(request: APIKeyCreateRequest): Promise<void> {
  const created = await mutation.run("new", () => createAPIKey(props.client, request), t("api_keys.created", { name: request.name }));
  if (!created) return;
  keys.value = [created.key, ...keys.value];
  token.value = created.token;
}

async function revoke(key: APIKey): Promise<void> {
  if (!(await askConfirm({
    title: t("api_keys.revoke_confirm", { name: key.name }),
    description: t("api_keys.revoke_confirm_text", { name: key.name }),
    confirmLabel: t("api_keys.revoke"),
    cancelLabel: t("ui.go_back"),
    destructive: true,
  }))) return;
  const revoked = await mutation.run(key.id, () => revokeAPIKey(props.client, key.id), t("api_keys.revoked", { name: key.name }));
  if (!revoked) return;
  keys.value = keys.value.map((item) => (item.id === revoked.id ? revoked : item));
}

function status(key: APIKey): "revoked" | "expired" | "active" {
  if (key.revoked_at) return "revoked";
  if (key.expires_at && new Date(key.expires_at).getTime() <= Date.now()) return "expired";
  return "active";
}

function date(value: string | null | undefined): string {
  return value ? new Date(value).toLocaleString() : t("api_keys.never");
}
</script>

<template>
  <UiPage>
    <UiPageHeader
      :title="t('api_keys.title')"
      :description="t('api_keys.summary')"
    />
    <MutationNotices
      :notice="mutation.notice.value"
      :error="mutation.error.value"
    />
    <NewTokenNotice
      v-if="token"
      :token="token"
      @dismiss="token = ''"
    />
    <ScreenState
      :loading="loading"
      :error="error"
      :retry="load"
      :loading-label="t('api_keys.loading')"
    >
      <UiCard :title="t('api_keys.create.title')">
        <CreateApiKeyForm
          :scopes="scopes"
          :busy="mutation.busy.value === 'new'"
          @submit="create"
        />
      </UiCard>
      <UiEmptyState
        v-if="keys.length === 0"
        :title="t('api_keys.empty_title')"
        :description="t('api_keys.empty_body')"
      />
      <UiCard
        v-else
        :title="t('api_keys.list.title')"
      >
        <ul
          class="key-list"
          :aria-label="t('api_keys.list.title')"
        >
          <li
            v-for="key in ordered"
            :key="key.id"
            class="key-row"
          >
            <div class="key-main">
              <strong>{{ key.name }}</strong>
              <span class="mono muted">ak_{{ key.prefix }}_…</span>
              <UiBadge :variant="status(key) === 'active' ? 'success' : 'neutral'">
                {{ t(`api_keys.status.${status(key)}`) }}
              </UiBadge>
            </div>
            <p class="muted">
              {{ t("api_keys.meta", { created: date(key.created_at), used: date(key.last_used_at), expires: date(key.expires_at) }) }}
            </p>
            <p class="mono key-scopes">
              {{ key.scopes.join(", ") }}
            </p>
            <UiButton
              v-if="status(key) === 'active'"
              type="button"
              variant="danger-quiet"
              size="sm"
              :loading="mutation.busy.value === key.id"
              :aria-label="t('api_keys.revoke_of', { name: key.name })"
              @click="revoke(key)"
            >
              {{ t("api_keys.revoke") }}
            </UiButton>
          </li>
        </ul>
      </UiCard>
    </ScreenState>
  </UiPage>
</template>

<style scoped>
.key-list {
  display: grid;
  gap: var(--space-4);
  list-style: none;
  margin: 0;
  padding: 0;
}
.key-row {
  display: grid;
  gap: var(--space-1);
  padding-block-end: var(--space-3);
  border-block-end: 1px solid var(--color-border);
}
.key-main {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
}
.key-row > :deep(button) {
  justify-self: start;
}
.key-scopes {
  overflow-wrap: anywhere;
  font-size: var(--text-sm, 0.875rem);
}
</style>
