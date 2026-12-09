<script setup lang="ts">
import { ChevronsUpDown } from "@lucide/vue";
import { computed } from "vue";

/** What the account menu button shows: an initial avatar, the email and a chevron. */
const props = defineProps<{ email?: string | undefined }>();
const initial = computed(() => (props.email?.trim()[0] ?? "?").toUpperCase());
</script>

<template>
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
</template>

<style>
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

@media (max-width: 40rem) {
  .user-menu__email,
  .user-menu__chevron {
    display: none;
  }
}
</style>
