import { onBeforeUnmount } from "vue";

/** Runs a check every two seconds while it asks to go on. Stops with the component. */
export function useRefresh(check: () => Promise<boolean>): () => void {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let stopped = false;

  function start(): void {
    clearTimeout(timer);
    if (stopped) return;
    timer = setTimeout(() => {
      void check().then((again) => { if (again) start(); });
    }, 2000);
  }

  onBeforeUnmount(() => {
    stopped = true;
    clearTimeout(timer);
  });
  return start;
}
