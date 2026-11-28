import { ref, type Ref } from "vue";

import { getAdminUser, type AdminUserDetail } from "@/modules/identity/api/admin-users.client";
import type { APIClient } from "@/shared/api/client";
import { safeError } from "@/shared/api/errors";

export interface AdminUserDetailState {
  detail: Ref<AdminUserDetail | undefined>;
  loading: Ref<boolean>;
  notFound: Ref<boolean>;
  errorMessage: Ref<string>;
  load: () => Promise<void>;
}

/** Loads one user for the lifecycle screens; a 404 is a state of its own, not an error banner. */
export function useAdminUserDetail(client: APIClient, userID: string): AdminUserDetailState {
  const detail = ref<AdminUserDetail>();
  // true from the first render: the screens show "Loading" before onMounted starts the request
  const loading = ref(true);
  const notFound = ref(false);
  const errorMessage = ref("");

  async function load(): Promise<void> {
    loading.value = true;
    notFound.value = false;
    errorMessage.value = "";
    try {
      detail.value = await getAdminUser(client, userID);
    } catch (error) {
      const failure = safeError(error);
      if (failure.status === 404) notFound.value = true;
      else errorMessage.value = failure.message;
    } finally {
      loading.value = false;
    }
  }

  return { detail, loading, notFound, errorMessage, load };
}
