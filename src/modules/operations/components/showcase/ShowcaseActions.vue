<script setup lang="ts">
import { AlignCenter, AlignLeft, AlignRight, Copy, Ellipsis, Pencil, Plus, Trash2 } from "@lucide/vue";
import { computed, ref } from "vue";

import { useI18n } from "@/i18n/i18n";
import { UiButton, UiButtonGroup, UiCard, UiCopyButton, UiIconButton, UiKbd, UiMenu, UiTooltip, type UiMenuItem } from "@/shared/components/ui";

/** Icon buttons, joined buttons, a menu of actions, copy and a tooltip. */
const { t } = useI18n();
const chosen = ref("");
const items = computed<UiMenuItem[]>(() => [
  { id: "edit", label: t("components.actions.edit"), icon: Pencil },
  { id: "duplicate", label: t("components.actions.duplicate"), icon: Copy },
  { id: "delete", label: t("components.actions.delete"), icon: Trash2, destructive: true, separated: true },
]);
const chosenLabel = computed(() => items.value.find((item) => item.id === chosen.value)?.label ?? "–");
</script>

<template>
  <UiCard
    :title="t('components.actions.title')"
    :description="t('components.actions.description')"
  >
    <div class="showcase-stack">
      <div class="showcase-row">
        <UiIconButton :label="t('components.actions.edit')">
          <Pencil
            :size="18"
            aria-hidden="true"
          />
        </UiIconButton>
        <UiIconButton
          :label="t('components.actions.add')"
          variant="secondary"
        >
          <Plus
            :size="18"
            aria-hidden="true"
          />
        </UiIconButton>
        <UiIconButton
          :label="t('components.actions.delete')"
          variant="danger"
        >
          <Trash2
            :size="18"
            aria-hidden="true"
          />
        </UiIconButton>
        <UiButtonGroup :label="t('components.actions.align')">
          <UiIconButton
            :label="t('components.actions.left')"
            variant="secondary"
          >
            <AlignLeft
              :size="18"
              aria-hidden="true"
            />
          </UiIconButton>
          <UiIconButton
            :label="t('components.actions.center')"
            variant="secondary"
          >
            <AlignCenter
              :size="18"
              aria-hidden="true"
            />
          </UiIconButton>
          <UiIconButton
            :label="t('components.actions.right')"
            variant="secondary"
          >
            <AlignRight
              :size="18"
              aria-hidden="true"
            />
          </UiIconButton>
        </UiButtonGroup>
      </div>
      <div class="showcase-row">
        <UiMenu
          :items="items"
          align="start"
          @select="chosen = $event"
        >
          <UiButton variant="secondary">
            <Ellipsis
              :size="18"
              aria-hidden="true"
            />{{ t("components.actions.menu") }}
          </UiButton>
        </UiMenu>
        <span
          class="showcase-label"
          aria-live="polite"
        >{{ t("components.actions.chosen", { value: chosenLabel }) }}</span>
      </div>
      <div class="showcase-row">
        <UiTooltip :text="t('components.actions.tooltip')">
          <UiButton variant="secondary">
            {{ t("components.actions.hover") }}
          </UiButton>
        </UiTooltip>
        <UiKbd :keys="['Ctrl', 'K']" />
        <span class="showcase-row showcase-row--tight"><code class="mono">site-01966f2</code><UiCopyButton value="site-01966f2" /></span>
      </div>
    </div>
  </UiCard>
</template>

<style scoped>
.showcase-stack { display: grid; gap: var(--space-4); }
.showcase-row { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-3); }
.showcase-row--tight { gap: var(--space-1); }
.showcase-label { color: var(--color-text-muted); font-size: var(--text-sm); }
</style>
