<script setup lang="ts">
import { ChevronsUpDown, LogOut, UserRound } from "@lucide/vue";
import {
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuPortal,
  DropdownMenuRoot,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "reka-ui";
import { computed, ref } from "vue";
import { useRouter } from "vue-router";

import { useI18n } from "@/i18n/i18n";

const props = defineProps<{
  email?: string | undefined;
  profileHref?: string | undefined;
  signOut?: (() => Promise<void>) | undefined;
}>();

const { t } = useI18n();
const router = useRouter();
const signingOut = ref(false);
const initial = computed(() => (props.email?.trim()[0] ?? "?").toUpperCase());

async function handleSignOut(): Promise<void> {
  if (props.signOut === undefined || signingOut.value) return;
  signingOut.value = true;
  try {
    await props.signOut();
  } finally {
    signingOut.value = false;
  }
}
</script>

<template>
  <DropdownMenuRoot>
    <DropdownMenuTrigger
      class="user-menu__trigger"
      :aria-label="t('navigation.account_menu')"
    >
      <span
        class="user-menu__avatar"
        aria-hidden="true"
      >{{ initial }}</span>
      <span class="user-menu__email">{{ email }}</span>
      <ChevronsUpDown
        :size="16"
        aria-hidden="true"
        class="user-menu__chevron"
      />
    </DropdownMenuTrigger>
    <DropdownMenuPortal>
      <DropdownMenuContent
        class="user-menu__content"
        align="end"
        :side-offset="6"
      >
        <DropdownMenuLabel class="user-menu__label">
          <span>{{ t("navigation.signed_in_as") }}</span>
          <strong>{{ email }}</strong>
        </DropdownMenuLabel>
        <DropdownMenuSeparator class="user-menu__separator" />
        <DropdownMenuItem
          v-if="profileHref"
          class="user-menu__item"
          @select="router.push(profileHref)"
        >
          <UserRound
            :size="16"
            aria-hidden="true"
          />
          {{ t("navigation.item.profile") }}
        </DropdownMenuItem>
        <DropdownMenuItem
          v-if="signOut"
          class="user-menu__item"
          :disabled="signingOut"
          @select="handleSignOut"
        >
          <LogOut
            :size="16"
            aria-hidden="true"
          />
          {{ signingOut ? t("navigation.signing_out") : t("navigation.sign_out") }}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenuPortal>
  </DropdownMenuRoot>
</template>

<style>
/* Not scoped: the menu content is portalled to <body>. */
.user-menu__trigger {
  display: inline-flex;
  min-height: var(--control-height-md);
  max-width: 18rem;
  align-items: center;
  gap: var(--space-2);
  padding: 0 var(--space-2) 0 var(--space-1);
  border: 1px solid transparent;
  border-radius: var(--radius-sm);
  color: var(--color-text);
  background: transparent;
  font-size: var(--text-sm);
  cursor: pointer;
}

.user-menu__trigger:hover,
.user-menu__trigger[data-state="open"] {
  border-color: var(--color-border);
  background: var(--color-surface);
}

.user-menu__avatar {
  display: grid;
  width: 2rem;
  height: 2rem;
  flex: none;
  place-items: center;
  border-radius: var(--radius-pill);
  color: var(--color-action);
  background: var(--color-action-soft);
  font-weight: 700;
}

.user-menu__email {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.user-menu__chevron {
  flex: none;
  color: var(--color-text-subtle);
}

.user-menu__content {
  z-index: 60;
  min-width: 15rem;
  padding: var(--space-1);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface);
  box-shadow: var(--shadow-overlay);
}

.user-menu__label {
  display: grid;
  gap: 2px;
  padding: var(--space-2) var(--space-3);
  color: var(--color-text-muted);
  font-size: var(--text-xs);
}

.user-menu__label strong {
  overflow: hidden;
  color: var(--color-text);
  font-size: var(--text-sm);
  text-overflow: ellipsis;
}

.user-menu__separator {
  height: 1px;
  margin: var(--space-1) 0;
  background: var(--color-border);
}

.user-menu__item {
  display: flex;
  min-height: var(--control-height-md);
  align-items: center;
  gap: var(--space-2);
  padding-inline: var(--space-3);
  border-radius: var(--radius-sm);
  color: var(--color-text);
  font-size: var(--text-sm);
  cursor: pointer;
  outline: none;
}

.user-menu__item[data-highlighted] {
  background: var(--color-surface-strong);
}

.user-menu__item[data-disabled] {
  cursor: wait;
  opacity: 0.6;
}

@media (max-width: 40rem) {
  .user-menu__email,
  .user-menu__chevron {
    display: none;
  }
}
</style>
