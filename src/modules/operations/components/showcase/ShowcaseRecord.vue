<script setup lang="ts">
import { useI18n } from "@/i18n/i18n";
import { UiAvatar, UiCard, UiCodeBlock, UiDescriptionList, UiTag } from "@/shared/components/ui";

/** One person or record: avatar, facts, tags and something to copy. */
const { t } = useI18n();
</script>

<template>
  <UiCard
    :title="t('components.record.title')"
    :description="t('components.record.description')"
  >
    <div class="showcase-stack">
      <div class="showcase-person">
        <UiAvatar
          name="Somchai Jaidee"
          size="lg"
        />
        <div><strong>Somchai Jaidee</strong><span>somchai@example.com</span></div>
        <UiAvatar name="แพรว ใจดี" />
        <UiAvatar
          name="Ana"
          size="sm"
        />
      </div>
      <UiDescriptionList :items="[{ id: 'name', label: t('components.record.name'), value: 'Somchai Jaidee' }, { id: 'tags', label: t('components.record.tags') }, { id: 'phone', label: t('components.record.phone') }]">
        <template #tags>
          <span class="showcase-row"><UiTag label="editor" /><UiTag label="thai" /></span>
        </template>
      </UiDescriptionList>
      <UiCodeBlock
        :label="t('components.record.code')"
        code="pnpm add --save-exact reka-ui"
      />
    </div>
  </UiCard>
</template>

<style scoped>
.showcase-stack { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-4); }
.showcase-person { display: flex; align-items: center; gap: var(--space-3); }
.showcase-person > div { display: grid; min-width: 0; flex: 1; }
.showcase-person > div > span { overflow: hidden; color: var(--color-text-muted); font-size: var(--text-sm); text-overflow: ellipsis; }
.showcase-row { display: flex; flex-wrap: wrap; gap: var(--space-2); }
</style>
