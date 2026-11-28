<script setup lang="ts">
import { computed, onMounted } from "vue";

import { useAdminUserForm } from "@/modules/identity/composables/useAdminUserForm";
import type { APIClient } from "@/shared/api/client";
import UiButton from "@/shared/components/ui/UiButton.vue";
import UiInput from "@/shared/components/ui/UiInput.vue";
import UiSelect from "@/shared/components/ui/UiSelect.vue";

const props = defineProps<{ client: APIClient; mode: "create" | "edit"; userID?: string }>();

const editing = computed(() => props.mode === "edit");
const { existing, form, saving, errorMessage, notice, loadExisting, submit } = useAdminUserForm(props);

onMounted(() => {
  if (editing.value) void loadExisting();
});
</script>

<template>
  <section
    class="admin-page"
    aria-labelledby="user-form-title"
  >
    <header class="page-header">
      <p class="eyebrow">
        IDENTITY · SYSTEM ADMINISTRATION
      </p>
      <h1 id="user-form-title">
        {{ editing ? "Edit user" : "Invite user" }}
      </h1>
      <p class="intro">
        {{ editing
          ? "Changes use optimistic versions: if someone else saved first, reload and try again."
          : "The user receives an email with a link to choose their own password." }}
      </p>
    </header>
    <p
      v-if="notice"
      class="notice"
      role="status"
    >
      {{ notice }}
    </p>
    <p
      v-if="errorMessage || existing.errorMessage.value"
      class="error-message"
      role="alert"
    >
      {{ errorMessage || existing.errorMessage.value }}
    </p>
    <div
      v-if="editing && existing.loading.value"
      class="panel state"
      role="status"
    >
      Loading user details…
    </div>
    <div
      v-else-if="editing && existing.notFound.value"
      class="panel state"
    >
      <h2>User not found</h2>
      <p>The user may have been removed. Return to the user list and try again.</p>
    </div>
    <form
      v-else-if="!editing || existing.detail.value"
      class="panel form"
      @submit.prevent="submit"
    >
      <label for="email">Email</label>
      <UiInput
        id="email"
        v-model="form.email"
        type="email"
        autocomplete="off"
        :disabled="editing"
        required
      />
      <label for="display-name">Display name</label>
      <UiInput
        id="display-name"
        v-model="form.display_name"
        required
      />
      <label for="timezone">Timezone</label>
      <UiInput
        id="timezone"
        v-model="form.timezone"
        placeholder="Asia/Bangkok"
        required
      />
      <label for="preferred-locale">Preferred locale</label>
      <UiInput
        id="preferred-locale"
        v-model="form.preferred_locale"
        placeholder="th"
        required
      />
      <template v-if="editing">
        <label for="status">Status</label>
        <UiSelect
          id="status"
          v-model="form.status"
        >
          <option value="active">
            Active
          </option>
          <option value="disabled">
            Disabled (signs out active sessions)
          </option>
        </UiSelect>
      </template>
      <UiButton
        type="submit"
        :loading="saving"
      >
        {{ editing ? "Save user" : "Send invitation" }}
      </UiButton>
    </form>
  </section>
</template>

<style scoped>
.admin-page { width: min(50rem, 100%); margin: auto; }
.page-header { margin-bottom: var(--space-5); }
h1, h2, p { margin-top: 0; }
h1 { color: var(--color-text); font-size: clamp(2rem, 4vw, 3.4rem); letter-spacing: -.045em; }
.eyebrow { color: var(--color-text-muted); font-size: var(--text-xs); font-weight: 750; letter-spacing: .14em; }
.intro { color: var(--color-text-muted); line-height: var(--line-normal); }
.panel { padding: var(--space-5); border: 1px solid var(--color-border); border-radius: var(--radius-xl); background: var(--color-surface); }
.state { padding-block: var(--space-12); text-align: center; }
.notice, .error-message { padding: var(--space-3); border: 1px solid var(--color-success); border-radius: var(--radius-md); color: var(--color-success); background: var(--color-success-soft); }
.error-message { border-color: var(--color-danger); color: var(--color-danger); background: var(--color-danger-soft); }
.form { display: grid; gap: var(--space-2); }
.form label { margin-top: var(--space-3); color: var(--color-text); font-weight: 700; }
.form button { margin-top: var(--space-4); justify-self: start; }
</style>
