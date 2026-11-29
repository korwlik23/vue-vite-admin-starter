<script setup lang="ts">
import { onMounted, ref } from "vue";

import { useI18n } from "@/i18n/i18n";
import { requestAdminUserPasswordReset } from "@/modules/identity/api/admin-users.client";
import { useAdminUserDetail } from "@/modules/identity/composables/useAdminUserDetail";
import type { APIClient } from "@/shared/api/client";
import { safeError } from "@/shared/api/errors";
import LoadingState from "@/shared/components/feedback/LoadingState.vue";
import MutationNotices from "@/shared/components/feedback/MutationNotices.vue";
import UiButton from "@/shared/components/ui/UiButton.vue";
import UiButtonLink from "@/shared/components/ui/UiButtonLink.vue";
import UiCard from "@/shared/components/ui/UiCard.vue";
import UiEmptyState from "@/shared/components/ui/UiEmptyState.vue";
import UiPage from "@/shared/components/ui/UiPage.vue";
import UiPageHeader from "@/shared/components/ui/UiPageHeader.vue";

// The admin never sees or sets a password: the API emails a one-time link to the user.
const props = defineProps<{ client: APIClient; userID: string }>();

const { t } = useI18n();
const user = useAdminUserDetail(props.client, props.userID);
const sending = ref(false);
const errorMessage = ref("");
const notice = ref("");

onMounted(() => void user.load());

async function send(): Promise<void> {
  if (sending.value) return;
  sending.value = true;
  errorMessage.value = "";
  notice.value = "";
  try {
    await requestAdminUserPasswordReset(props.client, props.userID);
    notice.value = t("users.reset.sent", { email: user.detail.value?.user.email ?? "" });
  } catch (error) {
    errorMessage.value = safeError(error).message;
  } finally {
    sending.value = false;
  }
}
</script>

<template>
  <UiPage class="reset-page">
    <UiPageHeader
      :title="t('users.reset.title')"
      :description="t('users.reset.summary')"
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
      :notice="notice"
      :error="errorMessage || user.errorMessage.value"
    />
    <LoadingState
      v-if="user.loading.value"
      :label="t('users.form.loading')"
    />
    <UiEmptyState
      v-else-if="user.notFound.value"
      :title="t('users.not_found.title')"
      :description="t('users.not_found.body')"
    />
    <UiCard v-else-if="user.detail.value">
      <form
        class="reset-form"
        :aria-label="t('users.reset.label')"
        @submit.prevent="send"
      >
        <dl class="reset-form__recipient">
          <dt>{{ t("users.reset.recipient") }}</dt>
          <dd>{{ user.detail.value.user.email }}</dd>
        </dl>
        <p class="reset-form__body">
          {{ t("users.reset.body") }}
        </p>
        <div>
          <!-- click.prevent: sends once whether or not the form is attached to a document -->
          <UiButton
            type="submit"
            :loading="sending"
            :loading-label="t('users.form.sending')"
            @click.prevent="send"
          >
            {{ t("users.reset.submit") }}
          </UiButton>
        </div>
      </form>
    </UiCard>
  </UiPage>
</template>

<style scoped>
.reset-page {
  max-width: var(--content-reading);
}

.reset-form {
  display: grid;
  gap: var(--space-4);
}

.reset-form__recipient {
  margin: 0;
}

.reset-form__recipient dt {
  color: var(--color-text-muted);
  font-size: var(--text-xs);
}

.reset-form__recipient dd {
  margin: var(--space-1) 0 0;
  color: var(--color-text);
  font-weight: 600;
  overflow-wrap: anywhere;
}

.reset-form__body {
  margin: 0;
  color: var(--color-text-muted);
  line-height: var(--line-normal);
}
</style>
