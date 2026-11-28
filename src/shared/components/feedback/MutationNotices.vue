<script setup lang="ts">
import UiAlert from "@/shared/components/ui/UiAlert.vue";

/** Result of the last write on a screen: a success notice or the reason it failed. */
withDefaults(defineProps<{ notice?: string; error?: string }>(), { notice: "", error: "" });
</script>

<template>
  <UiAlert
    v-if="notice"
    variant="success"
  >
    {{ notice }}
  </UiAlert>
  <UiAlert
    v-if="error"
    variant="danger"
  >
    {{ error }}
  </UiAlert>
</template>
