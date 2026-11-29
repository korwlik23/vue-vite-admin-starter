import { onBeforeUnmount, ref, type Ref } from "vue";

/** Matches the CSS breakpoint where the sidebar gives way to the iOS-style tab bar. */
export const compactQuery = "(max-width: 63.99rem)";

/**
 * True on phones and tablets. Screens use it to swap a desktop table for an iOS-style list;
 * plain layout changes stay in CSS. Without matchMedia (tests, server) it reports desktop.
 */
export function useCompactLayout(): Ref<boolean> {
  const media = typeof globalThis.matchMedia === "function" ? globalThis.matchMedia(compactQuery) : undefined;
  const compact = ref(media?.matches ?? false);
  if (!media) return compact;
  const update = (event: MediaQueryListEvent): void => { compact.value = event.matches; };
  media.addEventListener("change", update);
  onBeforeUnmount(() => media.removeEventListener("change", update));
  return compact;
}
