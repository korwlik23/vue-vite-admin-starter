import { readonly, ref } from "vue";

/**
 * The current page's title, shared between the page's large title and the compact navigation bar.
 * When the large title scrolls out of view, the bar shows the title in small type, as iOS does.
 */
const title = ref("");
const largeTitleVisible = ref(true);
let owner: symbol | undefined;

export function usePageTitle() {
  function claim(next: string): symbol {
    owner = Symbol("page-title");
    title.value = next;
    largeTitleVisible.value = true;
    return owner;
  }

  function update(token: symbol, next: string): void {
    if (token === owner) title.value = next;
  }

  function setLargeTitleVisible(token: symbol, visible: boolean): void {
    if (token === owner) largeTitleVisible.value = visible;
  }

  /** Only the page that set the title may clear it, so a page leaving late cannot blank its successor. */
  function release(token: symbol): void {
    if (token !== owner) return;
    owner = undefined;
    title.value = "";
    largeTitleVisible.value = true;
  }

  return {
    title: readonly(title),
    largeTitleVisible: readonly(largeTitleVisible),
    claim,
    update,
    setLargeTitleVisible,
    release,
  };
}
