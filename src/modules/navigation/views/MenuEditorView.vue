<script setup lang="ts">
import { computed, reactive, watch } from "vue";

import { useI18n } from "@/i18n/i18n";
import type { Menu, MenuItem, MenuItemInput, MenuUpdateRequest } from "@/modules/navigation/api/menus.client";
import MenuSettingsFields from "@/modules/navigation/components/MenuSettingsFields.vue";
import MenuTreeEditor from "@/modules/navigation/components/MenuTreeEditor.vue";
import MutationNotices from "@/shared/components/feedback/MutationNotices.vue";
import ScreenState from "@/shared/components/feedback/ScreenState.vue";
import UiButton from "@/shared/components/ui/UiButton.vue";
import UiButtonLink from "@/shared/components/ui/UiButtonLink.vue";
import UiCard from "@/shared/components/ui/UiCard.vue";
import type { LocaleOption } from "@/shared/components/ui/UiLocaleSelect.vue";
import UiPage from "@/shared/components/ui/UiPage.vue";
import UiPageHeader from "@/shared/components/ui/UiPageHeader.vue";
import { askConfirm } from "@/shared/composables/useConfirm";
import { useMutationState } from "@/shared/composables/useMutationState";

/** Edit one menu and its items. Saves carry the loaded version, so a parallel edit is refused instead of overwritten. */
const props = withDefaults(defineProps<{
  menu?: Menu | undefined;
  locales?: readonly LocaleOption[];
  save: (input: MenuUpdateRequest) => Promise<Menu>;
  remove?: ((input: { id: string; expected_version: number }) => Promise<void>) | undefined;
  loading?: boolean;
  error?: string;
  forbidden?: boolean;
  retry?: (() => void) | undefined;
  navigate?: ((to: string) => unknown) | undefined;
}>(), {
  menu: undefined,
  locales: () => [],
  remove: undefined,
  loading: false,
  error: "",
  forbidden: false,
  retry: undefined,
  navigate: undefined,
});

interface MenuDraft {
  key: string;
  name: string;
  locale_id: string;
  enabled: boolean;
  items: MenuItemInput[];
}

const { t } = useI18n();
const mutation = useMutationState();

function toInput(items: readonly MenuItem[]): MenuItemInput[] {
  return items.map((item) => ({
    id: item.id,
    label: item.label,
    target: item.target,
    target_kind: item.target_kind,
    position: item.position,
    enabled: item.enabled,
    ...(item.parent_id ? { parent_id: item.parent_id } : {}),
    ...(item.children && item.children.length > 0 ? { children: toInput(item.children) } : {}),
  }));
}

// Order on screen is the order on the site: positions follow the list after adds and removals.
function withPositions(items: readonly MenuItemInput[]): MenuItemInput[] {
  return items.map((item, position) => ({
    ...item,
    position,
    ...(item.children ? { children: withPositions(item.children) } : {}),
  }));
}

function copyMenu(menu: Menu): MenuDraft {
  return { key: menu.key, name: menu.name, locale_id: menu.locale_id, enabled: menu.enabled, items: toInput(menu.items) };
}

// The route renders this view before the menu has loaded; the form fills in once it arrives.
const draft = reactive<MenuDraft>({ key: "", name: "", locale_id: "", enabled: true, items: [] });

watch(() => props.menu, (menu) => {
  if (menu) Object.assign(draft, copyMenu(menu));
}, { deep: true, immediate: true });

const title = computed(() => props.menu ? t("menus.editor.title", { name: props.menu.name }) : t("menus.list.title"));

async function saveMenu(): Promise<void> {
  const menu = props.menu;
  if (!menu) return;
  const saved = await mutation.run("save", () => props.save({
    ...draft,
    name: draft.name.trim(),
    key: draft.key.trim(),
    items: withPositions(draft.items),
    expected_version: menu.version,
  }), t("menus.editor.saved"));
  if (saved !== undefined) props.retry?.();
}

async function removeMenu(): Promise<void> {
  const { menu, remove } = props;
  if (!menu || !remove) return;
  if (!(await askConfirm({
    title: t("menus.editor.confirm_delete", { name: menu.name }),
    description: t("menus.editor.confirm_delete_text", { name: menu.name }),
    confirmLabel: t("menus.editor.delete"),
    destructive: true,
  }))) return;
  const done = await mutation.run("delete", async () => {
    await remove({ id: menu.id, expected_version: menu.version });
    return true;
  }, t("menus.editor.deleted"));
  if (done !== undefined) void props.navigate?.("/navigation/menus");
}
</script>

<template>
  <UiPage class="menu-editor">
    <UiPageHeader
      :title="title"
      :description="t('menus.editor.summary')"
    >
      <template #actions>
        <UiButtonLink
          to="/navigation/menus"
          variant="ghost"
          size="sm"
        >
          {{ t("menus.editor.back") }}
        </UiButtonLink>
      </template>
    </UiPageHeader>
    <MutationNotices
      :notice="mutation.notice.value"
      :error="mutation.error.value"
    />
    <ScreenState
      :forbidden="forbidden"
      :loading="loading"
      :error="error"
      :retry="retry"
      :loading-label="t('menus.editor.loading')"
    >
      <template v-if="menu">
        <MenuSettingsFields
          v-model:name="draft.name"
          v-model:menu-key="draft.key"
          v-model:locale-id="draft.locale_id"
          v-model:enabled="draft.enabled"
          :locales="locales"
          :disabled="Boolean(mutation.busy.value)"
        />
        <UiCard
          :title="t('menus.editor.items')"
          :description="t('menus.editor.items_hint')"
        >
          <MenuTreeEditor
            v-model="draft.items"
            :disabled="Boolean(mutation.busy.value)"
          />
        </UiCard>
        <footer class="menu-editor__footer">
          <UiButton
            v-if="remove"
            variant="danger-quiet"
            type="button"
            :disabled="Boolean(mutation.busy.value)"
            :aria-label="t('menus.editor.delete_of', { name: menu.name })"
            @click="removeMenu"
          >
            {{ t("menus.editor.delete") }}
          </UiButton>
          <UiButton
            :loading="mutation.busy.value === 'save'"
            :loading-label="t('common.actions.saving')"
            type="button"
            :disabled="Boolean(mutation.busy.value)"
            :aria-label="t('menus.editor.save_of', { name: menu.name })"
            @click="saveMenu"
          >
            {{ t("menus.editor.save") }}
          </UiButton>
        </footer>
      </template>
    </ScreenState>
  </UiPage>
</template>

<style scoped>
.menu-editor {
  max-width: 64rem;
}

.menu-editor__footer {
  display: flex;
  justify-content: flex-end;
  gap: var(--space-3);
}
</style>
