<script setup lang="ts">
import { onMounted, ref } from "vue";

import { requestAdminUserPasswordReset } from "@/modules/identity/api/admin-users.client";
import { useAdminUserDetail } from "@/modules/identity/composables/useAdminUserDetail";
import type { APIClient } from "@/shared/api/client";
import { safeError } from "@/shared/api/errors";
import UiButton from "@/shared/components/ui/UiButton.vue";

// The admin never sees or sets a password: the API emails a one-time link to the user.
const props = defineProps<{ client: APIClient; userID: string }>();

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
    notice.value = `Password reset email sent to ${user.detail.value?.user.email ?? "the user"}.`;
  } catch (error) {
    errorMessage.value = safeError(error).message;
  } finally {
    sending.value = false;
  }
}
</script>

<template>
  <section
    class="admin-page"
    aria-labelledby="password-reset-title"
  >
    <header class="page-header">
      <p class="eyebrow">
        IDENTITY · SYSTEM ADMINISTRATION
      </p>
      <h1 id="password-reset-title">
        Reset password
      </h1>
    </header>
    <p
      v-if="notice"
      class="notice"
      role="status"
    >
      {{ notice }}
    </p>
    <p
      v-if="errorMessage || user.errorMessage.value"
      class="error-message"
      role="alert"
    >
      {{ errorMessage || user.errorMessage.value }}
    </p>
    <div
      v-if="user.loading.value"
      class="panel state"
      role="status"
    >
      Loading user details…
    </div>
    <div
      v-else-if="user.notFound.value"
      class="panel state"
    >
      <h2>User not found</h2>
      <p>The user may have been removed. Return to the user list and try again.</p>
    </div>
    <form
      v-else-if="user.detail.value"
      class="panel form"
      @submit.prevent="send"
    >
      <p>
        Send a password reset link to <strong>{{ user.detail.value.user.email }}</strong>.
        Their current sessions end once they choose a new password.
      </p>
      <!-- click.prevent: sends once whether or not the form is attached to a document -->
      <UiButton
        type="submit"
        :loading="sending"
        @click.prevent="send"
      >
        Send reset email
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
.form { display: grid; gap: var(--space-4); color: var(--color-text); line-height: var(--line-normal); }
.form button { justify-self: start; }
</style>
