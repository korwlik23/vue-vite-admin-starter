<script setup lang="ts">
import { onMounted, ref } from "vue";

import { useI18n } from "@/i18n/i18n";
import { getMyProfile, updateMyProfile, type UserProfile } from "@/modules/identity/api/profile.client";
import PasswordChangeForm from "@/modules/identity/components/PasswordChangeForm.vue";
import ProfileDetailsForm from "@/modules/identity/components/ProfileDetailsForm.vue";
import type { APIClient } from "@/shared/api/client";
import { safeError } from "@/shared/api/errors";
import MutationNotices from "@/shared/components/feedback/MutationNotices.vue";
import ScreenState from "@/shared/components/feedback/ScreenState.vue";
import UiCard from "@/shared/components/ui/UiCard.vue";
import UiPage from "@/shared/components/ui/UiPage.vue";
import UiPageHeader from "@/shared/components/ui/UiPageHeader.vue";
import { useMutationState } from "@/shared/composables/useMutationState";

/** The signed-in person's own details and password. */
const props = defineProps<{ client: APIClient }>();

const { t } = useI18n();
const profile = ref<UserProfile>();
const loading = ref(true);
const loadError = ref("");
const saving = useMutationState();

onMounted(() => void load());

async function load(): Promise<void> {
  loading.value = true;
  loadError.value = "";
  try {
    profile.value = await getMyProfile(props.client);
  } catch (cause) {
    loadError.value = safeError(cause).message;
  } finally {
    loading.value = false;
  }
}

async function save(draft: Pick<UserProfile, "display_name" | "timezone" | "preferred_locale">): Promise<void> {
  const current = profile.value;
  if (!current) return;
  const updated = await saving.run("profile", () => updateMyProfile(props.client, draft, current.version), t("profile.saved"));
  if (updated) profile.value = updated;
}
</script>

<template>
  <UiPage class="profile-page">
    <UiPageHeader
      :title="t('profile.title')"
      :description="t('profile.summary')"
    />
    <ScreenState
      :loading="loading"
      :error="loadError"
      :retry="load"
      :loading-label="t('profile.loading')"
    >
      <template v-if="profile">
        <UiCard :title="t('profile.details.title')">
          <div class="profile-page__stack">
            <MutationNotices
              :notice="saving.notice.value"
              :error="saving.error.value"
            />
            <ProfileDetailsForm
              :profile="profile"
              :busy="saving.busy.value !== ''"
              @submit="save"
            />
          </div>
        </UiCard>
        <UiCard
          :title="t('profile.password.title')"
          :description="t('profile.password.summary')"
        >
          <PasswordChangeForm :client="client" />
        </UiCard>
      </template>
    </ScreenState>
  </UiPage>
</template>

<style scoped>
.profile-page {
  max-width: var(--content-reading);
}

.profile-page__stack {
  display: grid;
  gap: var(--space-4);
}
</style>
