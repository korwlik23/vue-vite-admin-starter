<script setup lang="ts">
import { computed, ref } from "vue";

import type { AdminNavigationItem } from "@/app/navigation";
import { navigationIconTones } from "@/app/views/navigation-tones";
import { useI18n } from "@/i18n/i18n";
import { adminLocales, type AdminLocale } from "@/i18n/locale-preference";
import { navigationIcons } from "@/shared/components/shell/nav-icons";
import { UiListGroup, UiListRow, UiPage, UiPageHeader, UiSegmented } from "@/shared/components/ui";

/** The Account tab on phones and tablets: who is signed in, profile and inbox, language, and sign out. */
const props = defineProps<{
  items: readonly AdminNavigationItem[];
  email?: string | undefined;
  signOut?: (() => Promise<void>) | undefined;
}>();

const { t, locale, setLocale } = useI18n();
const signingOut = ref(false);
const accountItems = computed(() => props.items.filter((item) => item.group === "account"));
const initial = computed(() => (props.email?.trim()[0] ?? "?").toUpperCase());
const language = computed({
  get: () => locale.value,
  set: (value: AdminLocale) => setLocale(value),
});
const languageOptions = adminLocales.map((option) => ({ value: option.code as AdminLocale, label: option.name }));

async function handleSignOut(): Promise<void> {
  if (!props.signOut || signingOut.value) return;
  signingOut.value = true;
  try {
    await props.signOut();
  } finally {
    signingOut.value = false;
  }
}
</script>

<template>
  <UiPage class="account-page">
    <UiPageHeader :title="t('navigation.group.account')" />
    <UiListGroup
      v-if="email"
      :label="t('navigation.signed_in_as')"
    >
      <UiListRow
        :title="email"
        :subtitle="t('navigation.signed_in_as')"
      >
        <template #leading>
          <span
            class="account-avatar"
            aria-hidden="true"
          >{{ initial }}</span>
        </template>
      </UiListRow>
    </UiListGroup>
    <UiListGroup
      v-if="accountItems.length > 0"
      :label="t('navigation.account_menu')"
    >
      <UiListRow
        v-for="item in accountItems"
        :key="item.id"
        :title="t(item.labelKey)"
        :to="item.href"
      >
        <template #leading>
          <span
            class="ui-list-row__icon"
            :style="{ '--list-icon-color': navigationIconTones[item.icon] }"
          >
            <component
              :is="navigationIcons[item.icon]"
              :size="18"
              :stroke-width="2"
              aria-hidden="true"
            />
          </span>
        </template>
      </UiListRow>
    </UiListGroup>
    <UiListGroup :header="t('navigation.language')">
      <li class="account-language">
        <UiSegmented
          v-model="language"
          name="admin-language"
          :label="t('navigation.language')"
          :options="languageOptions"
        />
      </li>
    </UiListGroup>
    <UiListGroup
      v-if="signOut"
      :label="t('navigation.sign_out')"
    >
      <UiListRow
        :title="signingOut ? t('navigation.signing_out') : t('navigation.sign_out')"
        button
        destructive
        :chevron="false"
        :disabled="signingOut"
        @select="handleSignOut"
      />
    </UiListGroup>
  </UiPage>
</template>

<style scoped>
.account-page { max-width: var(--content-reading); }
.account-avatar {
  display: inline-grid;
  width: 2.75rem;
  height: 2.75rem;
  flex: none;
  place-items: center;
  border-radius: var(--radius-circle);
  color: var(--color-action);
  background: var(--color-action-soft);
  font-size: 1.25rem;
  font-weight: 600;
}
.account-language { padding: var(--space-3) var(--space-4); }
</style>
