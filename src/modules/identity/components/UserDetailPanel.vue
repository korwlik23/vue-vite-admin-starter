<script setup lang="ts">
import type { AdminUserDetail } from "@/modules/identity/api/admin-users.client";
import UiButton from "@/shared/components/ui/UiButton.vue";

defineProps<{ detail: AdminUserDetail | undefined; loading: boolean; busy: boolean }>();
defineEmits<{ "toggle-status": [] }>();
</script>

<template>
  <aside
    class="panel detail"
    aria-live="polite"
  >
    <div
      v-if="loading"
      role="status"
    >
      Loading user detail…
    </div>
    <div v-else-if="!detail">
      <h2>Select a user</h2>
      <p>Choose a row to inspect memberships and security state.</p>
    </div>
    <div v-else>
      <p class="eyebrow">
        USER DETAIL
      </p>
      <h2>{{ detail.user.email }}</h2>
      <dl>
        <div>
          <dt>Status</dt>
          <dd>
            <span
              class="status"
              :data-status="detail.user.status"
            >{{ detail.user.status }}</span>
          </dd>
        </div>
        <div>
          <dt>Authorization version</dt>
          <dd>{{ detail.user.authorization_version }}</dd>
        </div>
        <div>
          <dt>Memberships</dt>
          <dd>{{ detail.memberships.length }}</dd>
        </div>
      </dl>
      <div class="actions">
        <UiButton
          type="button"
          :disabled="busy"
          @click="$emit('toggle-status')"
        >
          {{ detail.user.status === "active" ? "Disable user" : "Enable user" }}
        </UiButton>
        <RouterLink
          class="action-link"
          :to="`/users/${encodeURIComponent(detail.user.id)}/edit`"
        >
          Edit
        </RouterLink>
        <RouterLink
          class="action-link"
          :to="`/users/${encodeURIComponent(detail.user.id)}/password-reset`"
        >
          Reset password
        </RouterLink>
      </div>
      <h3>Membership summary</h3>
      <ul v-if="detail.memberships.length">
        <li
          v-for="membership in detail.memberships"
          :key="membership.id"
        >
          {{ membership.account_slug }} · {{ membership.status }}
        </li>
      </ul>
      <p v-else>
        No memberships.
      </p>
    </div>
  </aside>
</template>

<style scoped>
.panel { min-width: 0; padding: var(--space-4); border: 1px solid var(--color-border); border-radius: var(--radius-xl); background: var(--color-surface); }
h2, h3, p { margin-top: 0; }
h2 { color: var(--color-text); font-size: var(--text-lg); }
.eyebrow { margin-bottom: var(--space-1); color: var(--color-text-muted); font-size: var(--text-xs); font-weight: 750; letter-spacing: .14em; }
dl { display: grid; gap: var(--space-3); margin-bottom: var(--space-5); }
dt { color: var(--color-text-subtle); font-size: var(--text-xs); }
dd { margin: var(--space-1) 0 0; color: var(--color-text); font-weight: 700; }
li { margin-bottom: var(--space-1); color: var(--color-text-muted); }
.status { color: var(--color-text-muted); font-size: var(--text-sm); font-weight: 750; text-transform: capitalize; }
.status[data-status="active"] { color: var(--color-success); }
.status[data-status="disabled"] { color: var(--color-danger); }
.actions { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-3); margin-bottom: var(--space-5); }
.action-link { color: var(--color-action); font-weight: 700; }
</style>
