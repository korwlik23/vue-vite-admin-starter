<script setup lang="ts">
import { computed, ref } from "vue";

import { useI18n } from "@/i18n/i18n";
import { searchContent, type SearchHit } from "@/modules/search/api/search.client";
import SearchResults from "@/modules/search/components/SearchResults.vue";
import type { APIClient } from "@/shared/api/client";
import { safeError } from "@/shared/api/errors";
import { UiAlert, UiButton, UiEmptyState, UiField, UiSearchInput, UiSelect } from "@/shared/components/ui";

/** Finds pages and posts of one language in any status. */
const props = defineProps<{ client: APIClient; locales: readonly { code: string; name: string; default: boolean }[] }>();

const { t } = useI18n();
const text = ref("");
const locale = ref((props.locales.find((item) => item.default) ?? props.locales[0])?.code ?? "");
/** What the results on screen belong to. */
const shown = ref<{ text: string; locale: string }>();
const items = ref<SearchHit[]>([]);
const hasMore = ref(false);
const busy = ref(false);
const error = ref("");
const ready = computed(() => Array.from(text.value.trim()).length >= 2 && locale.value !== "");
let latest = 0;

async function run(search: { text: string; locale: string }, offset: number): Promise<void> {
  const request = (latest += 1);
  busy.value = true;
  error.value = "";
  try {
    const page = await searchContent(props.client, search.locale, search.text, offset);
    if (request !== latest) return;
    items.value = offset === 0 ? page.items : [...items.value, ...page.items];
    hasMore.value = page.has_more;
    shown.value = search;
  } catch (cause) {
    if (request === latest) error.value = safeError(cause).message;
  } finally {
    if (request === latest) busy.value = false;
  }
}

function submit(): void {
  if (ready.value) void run({ text: text.value.trim(), locale: locale.value }, 0);
}

function more(): void {
  if (shown.value) void run(shown.value, items.value.length);
}
</script>

<template>
  <div class="content-search">
    <form
      class="content-search__form"
      role="search"
      @submit.prevent="submit"
    >
      <UiField
        id="search-text"
        :label="t('search.text')"
      >
        <UiSearchInput
          id="search-text"
          v-model="text"
          :label="t('search.text')"
          maxlength="100"
        />
      </UiField>
      <UiField
        v-if="props.locales.length > 1"
        id="search-locale"
        :label="t('search.locale')"
      >
        <UiSelect
          id="search-locale"
          v-model="locale"
        >
          <option
            v-for="option in props.locales"
            :key="option.code"
            :value="option.code"
          >
            {{ option.name }} ({{ option.code }})
          </option>
        </UiSelect>
      </UiField>
      <UiButton
        type="submit"
        :disabled="!ready"
        :loading="busy"
      >
        {{ t("search.submit") }}
      </UiButton>
    </form>
    <UiAlert
      v-if="error"
      variant="danger"
    >
      {{ error }}
    </UiAlert>
    <template v-if="shown">
      <UiEmptyState
        v-if="items.length === 0"
        :title="t('search.empty_title')"
        :description="t('search.empty_body', { text: shown.text })"
      />
      <SearchResults
        v-else
        :items="items"
        :locale="shown.locale"
      />
      <UiButton
        v-if="hasMore"
        type="button"
        variant="secondary"
        data-testid="search-more"
        :loading="busy"
        @click="more"
      >
        {{ t("search.more") }}
      </UiButton>
    </template>
  </div>
</template>

<style scoped>
.content-search {
  display: grid;
  justify-items: start;
  gap: var(--space-4);
}
.content-search > * {
  max-width: 100%;
}
.content-search__form {
  display: flex;
  width: 100%;
  flex-wrap: wrap;
  align-items: end;
  gap: var(--space-3);
}
.content-search__form > :first-child {
  flex: 1 1 16rem;
}
</style>
