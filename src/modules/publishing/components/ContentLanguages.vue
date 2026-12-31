<script setup lang="ts">
import { useI18n } from "@/i18n/i18n";
import { contentEditPath, contentTranslatePath, type ContentLanguage } from "@/modules/publishing/content-status";
import UiButtonLink from "@/shared/components/ui/UiButtonLink.vue";

/** Links to the other languages of this content, or to a form that adds one. */
defineProps<{ contentID: string; locale: string; languages: readonly ContentLanguage[] }>();

const { t } = useI18n();
</script>

<template>
  <nav
    class="content-languages"
    :aria-label="t('publishing.languages.title')"
  >
    <UiButtonLink
      v-for="language in languages"
      :key="language.code"
      :to="language.exists ? contentEditPath({ content_id: contentID }, language.code) : contentTranslatePath(contentID, locale, language.code)"
      :variant="language.exists ? 'secondary' : 'ghost'"
      size="sm"
    >
      {{ t(language.exists ? "publishing.languages.edit" : "publishing.languages.add", { name: language.name }) }}
    </UiButtonLink>
  </nav>
</template>

<style scoped>
.content-languages { display: flex; flex-wrap: wrap; gap: var(--space-2); }
</style>
