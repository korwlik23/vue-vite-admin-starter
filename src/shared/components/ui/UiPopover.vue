<script setup lang="ts">
import { PopoverContent, PopoverPortal, PopoverRoot, PopoverTrigger } from "reka-ui";
import "@/shared/components/ui/overlay.css";

/** A small panel attached to a button, for filters or a short form. Put the button in the trigger slot. */
withDefaults(defineProps<{ label: string; align?: "start" | "center" | "end" }>(), { align: "start" });
</script>

<template>
  <PopoverRoot v-slot="{ close }">
    <PopoverTrigger as-child>
      <slot name="trigger" />
    </PopoverTrigger>
    <PopoverPortal>
      <PopoverContent
        class="ui-popup ui-popover"
        :align="align"
        :side-offset="6"
        :collision-padding="8"
        :aria-label="label"
        :aria-labelledby="undefined"
      >
        <slot :close="close" />
      </PopoverContent>
    </PopoverPortal>
  </PopoverRoot>
</template>

<style>
.ui-popover { width: min(20rem, calc(100vw - 1rem)); padding: var(--space-4); }
</style>
