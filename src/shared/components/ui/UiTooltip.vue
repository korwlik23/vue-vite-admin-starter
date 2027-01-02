<script setup lang="ts">
import { TooltipContent, TooltipPortal, TooltipProvider, TooltipRoot, TooltipTrigger } from "reka-ui";

/** A short hint on hover or keyboard focus. Touch screens have no hover, so never put anything essential here. */
withDefaults(defineProps<{ text: string; side?: "top" | "right" | "bottom" | "left" }>(), { side: "top" });
</script>

<template>
  <TooltipProvider :delay-duration="250">
    <TooltipRoot>
      <TooltipTrigger as-child>
        <slot />
      </TooltipTrigger>
      <TooltipPortal>
        <TooltipContent
          class="ui-tooltip"
          :side="side"
          :side-offset="6"
          :collision-padding="8"
        >
          {{ text }}
        </TooltipContent>
      </TooltipPortal>
    </TooltipRoot>
  </TooltipProvider>
</template>

<style>
.ui-tooltip { z-index: 90; max-width: 18rem; padding: var(--space-1) var(--space-3); border-radius: var(--radius-sm); color: var(--color-canvas); background: var(--color-text); font-size: 0.8125rem; }
</style>
