<script setup lang="ts">
import { DropdownMenuContent, DropdownMenuItem, DropdownMenuPortal, DropdownMenuRoot, DropdownMenuSeparator, DropdownMenuTrigger } from "reka-ui";

import type { UiMenuItem } from "@/shared/components/ui/menu-item";
import "@/shared/components/ui/overlay.css";

/** A list of actions behind one button. Put a single UiButton or UiIconButton in the default slot. */
withDefaults(defineProps<{ items: readonly UiMenuItem[]; align?: "start" | "end" }>(), { align: "end" });
defineEmits<{ select: [id: string] }>();
</script>

<template>
  <DropdownMenuRoot :modal="false">
    <DropdownMenuTrigger as-child>
      <slot />
    </DropdownMenuTrigger>
    <DropdownMenuPortal>
      <DropdownMenuContent
        class="ui-popup ui-menu"
        :align="align"
        :side-offset="6"
        :collision-padding="8"
      >
        <template
          v-for="item in items"
          :key="item.id"
        >
          <DropdownMenuSeparator
            v-if="item.separated"
            class="ui-popup__separator"
          />
          <DropdownMenuItem
            class="ui-popup__item"
            :class="{ 'ui-popup__item--danger': item.destructive }"
            :disabled="item.disabled ?? false"
            @select="$emit('select', item.id)"
          >
            <component
              :is="item.icon"
              v-if="item.icon"
              :size="17"
              :stroke-width="1.75"
              aria-hidden="true"
            />
            {{ item.label }}
          </DropdownMenuItem>
        </template>
      </DropdownMenuContent>
    </DropdownMenuPortal>
  </DropdownMenuRoot>
</template>

<style>
.ui-menu { min-width: 12rem; max-width: min(20rem, calc(100vw - 1rem)); }
</style>
