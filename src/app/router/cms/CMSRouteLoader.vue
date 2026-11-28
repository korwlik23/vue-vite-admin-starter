<script setup lang="ts">
import type { Component } from "vue";
import { computed, onMounted, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";

import type { APIClient } from "@/shared/api/client";
import { safeError } from "@/shared/api/errors";

export interface CMSRouteAdapter {
  initial: Record<string, unknown>;
  load?: () => Promise<Record<string, unknown>>;
}

export type CMSRouteAdapterFactory = (
  client: APIClient,
  route: ReturnType<typeof useRoute>,
) => CMSRouteAdapter;

const props = defineProps<{
  view: Component;
  client: APIClient;
  factory: CMSRouteAdapterFactory;
}>();

const route = useRoute();
const router = useRouter();
// The adapter is built before the first render, so the view never mounts without its action props.
const first = props.factory(props.client, route);
const loading = ref(first.load !== undefined);
const error = ref("");
const values = ref<Record<string, unknown>>({ ...first.initial });

async function load(next: CMSRouteAdapter = props.factory(props.client, route)): Promise<void> {
  loading.value = true;
  error.value = "";
  values.value = { ...next.initial };
  if (!next.load) {
    loading.value = false;
    return;
  }
  try {
    values.value = { ...next.initial, ...(await next.load()) };
  } catch (cause) {
    error.value = safeError(cause).message;
  } finally {
    loading.value = false;
  }
}

onMounted(() => void load(first));
watch(() => route.fullPath, () => void load());

const viewProps = computed(() => ({
  ...values.value,
  loading: loading.value,
  error: error.value,
  retry: () => void load(),
  // Views move on after a write (saved → edit page, deleted → list) without importing the router themselves.
  navigate: (to: string) => router.push(to),
}));
</script>

<template>
  <component
    :is="props.view"
    v-bind="viewProps"
  />
</template>
