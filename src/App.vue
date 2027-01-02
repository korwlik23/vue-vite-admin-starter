<script setup lang="ts">
import { RouterView } from "vue-router";

import UiConfirmHost from "@/shared/components/ui/UiConfirmHost.vue";
import UiToaster from "@/shared/components/ui/UiToaster.vue";
</script>

<template>
  <RouterView />
  <UiConfirmHost />
  <UiToaster />
</template>
