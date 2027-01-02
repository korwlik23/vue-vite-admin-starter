<script setup lang="ts">
import { onMounted, ref } from "vue";

import { useI18n } from "@/i18n/i18n";
import { getEffectivePermissions } from "@/modules/authorization/api/permissions.client";
import { getAdminUser } from "@/modules/identity/api/admin-users.client";
import { linkIdentity, listIdentities, unlinkIdentity, type OIDCIdentity, type OIDCLinkRequest } from "@/modules/oidc/api/links.client";
import { createProviderSignIn, type OIDCProvider } from "@/modules/oidc/api/sign-in.client";
import LinkIdentityForm from "@/modules/oidc/components/LinkIdentityForm.vue";
import type { APIClient } from "@/shared/api/client";
import { safeError } from "@/shared/api/errors";
import MutationNotices from "@/shared/components/feedback/MutationNotices.vue";
import ScreenState from "@/shared/components/feedback/ScreenState.vue";
import { UiButton, UiCard, UiEmptyState, UiPage, UiPageHeader } from "@/shared/components/ui";
import UiButtonLink from "@/shared/components/ui/UiButtonLink.vue";
import { askConfirm } from "@/shared/composables/useConfirm";
import { useMutationState } from "@/shared/composables/useMutationState";
import { hasPermission } from "@/shared/permissions/permissions";

/** Which provider identities may sign in as one user. */
const props = defineProps<{ client: APIClient; userID: string }>();

const { t, formatDate } = useI18n();
const email = ref("");
const identities = ref<OIDCIdentity[]>([]);
const providers = ref<OIDCProvider[]>([]);
const canManage = ref(false);
const formVersion = ref(0);
const loading = ref(true);
const error = ref("");
const mutation = useMutationState();

onMounted(() => void load());

async function load(): Promise<void> {
  loading.value = true;
  error.value = "";
  try {
    const [user, linked, configured, effective] = await Promise.all([
      getAdminUser(props.client, props.userID),
      listIdentities(props.client, props.userID),
      createProviderSignIn(props.client).providers(),
      getEffectivePermissions(props.client),
    ]);
    email.value = user.user.email;
    identities.value = linked;
    providers.value = configured;
    canManage.value = hasPermission(effective.permissions, "oidc.identities.manage.system");
  } catch (cause) {
    error.value = safeError(cause).message;
  } finally {
    loading.value = false;
  }
}

const providerName = (id: string) => providers.value.find((item) => item.id === id)?.name ?? id;

async function link(request: OIDCLinkRequest): Promise<void> {
  const name = providerName(request.provider);
  if (!(await askConfirm({
    title: t("oidc.links.confirm_link", { provider: name, email: email.value }),
    description: t("oidc.links.confirm_link_text", { provider: name, email: email.value }),
    confirmLabel: t("oidc.links.submit"),
  }))) return;
  const linked = await mutation.run("new", () => linkIdentity(props.client, props.userID, request), t("oidc.links.linked"));
  if (!linked) return;
  identities.value = [...identities.value, linked];
  formVersion.value += 1;
}

async function unlink(identity: OIDCIdentity): Promise<void> {
  if (!(await askConfirm({
    title: t("oidc.links.confirm_unlink", { provider: providerName(identity.provider), email: email.value }),
    description: t("oidc.links.confirm_unlink_text", { provider: providerName(identity.provider), email: email.value }),
    confirmLabel: t("oidc.links.unlink"),
    destructive: true,
  }))) return;
  const done = await mutation.run(identity.id, async () => {
    await unlinkIdentity(props.client, props.userID, identity.id);
    return true;
  }, t("oidc.links.unlinked"));
  if (done) identities.value = identities.value.filter((item) => item.id !== identity.id);
}
</script>

<template>
  <UiPage class="linked-page">
    <UiPageHeader
      :title="t('oidc.links.title')"
      :description="email || t('oidc.links.summary')"
    >
      <template #actions>
        <UiButtonLink
          to="/users"
          variant="secondary"
        >
          {{ t("users.form.back") }}
        </UiButtonLink>
      </template>
    </UiPageHeader>
    <MutationNotices
      :notice="mutation.notice.value"
      :error="mutation.error.value"
    />
    <ScreenState
      :loading="loading"
      :error="error"
      :retry="load"
      :loading-label="t('oidc.links.loading')"
    >
      <UiEmptyState
        v-if="identities.length === 0"
        :title="t('oidc.links.empty_title')"
        :description="t('oidc.links.empty_body')"
      />
      <UiCard v-else>
        <ul class="linked-list">
          <li
            v-for="identity in identities"
            :key="identity.id"
          >
            <div class="linked-list__identity">
              <strong>{{ providerName(identity.provider) }}</strong>
              <span class="linked-list__subject">{{ identity.subject }}</span>
              <span>{{ identity.last_login_at
                ? t("oidc.links.last_used", { date: formatDate(identity.last_login_at) })
                : t("oidc.links.never_used") }}</span>
            </div>
            <UiButton
              v-if="canManage"
              variant="danger-quiet"
              size="sm"
              :loading="mutation.busy.value === identity.id"
              :loading-label="t('common.actions.saving')"
              :aria-label="t('oidc.links.unlink_label', { provider: providerName(identity.provider) })"
              @click="unlink(identity)"
            >
              {{ t("oidc.links.unlink") }}
            </UiButton>
          </li>
        </ul>
      </UiCard>
      <UiCard
        v-if="canManage && providers.length"
        :title="t('oidc.links.add')"
        :description="t('oidc.links.add_body')"
      >
        <LinkIdentityForm
          :key="formVersion"
          :providers="providers"
          :busy="mutation.busy.value === 'new'"
          @link="link"
        />
      </UiCard>
    </ScreenState>
  </UiPage>
</template>

<style scoped>
.linked-page {
  max-width: var(--content-reading);
}

.linked-list {
  display: grid;
  gap: var(--space-4);
  margin: 0;
  padding: 0;
  list-style: none;
}

.linked-list li {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
}

.linked-list__identity {
  display: grid;
  gap: var(--space-1);
  min-width: 0;
  color: var(--color-text-muted);
  font-size: var(--text-sm);
}

.linked-list__identity strong { color: var(--color-text); }
.linked-list__subject { overflow-wrap: anywhere; }
</style>
