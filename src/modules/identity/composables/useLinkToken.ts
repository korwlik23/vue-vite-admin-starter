import { onMounted, ref, type Ref } from "vue";
import { useRoute, useRouter } from "vue-router";

/**
 * Reads the one-time token from an emailed link and removes it from the
 * address bar, so it does not stay in history or leak through the referrer.
 */
export function useLinkToken(): Ref<string> {
  const route = useRoute();
  const router = useRouter();
  const raw = route.query.token;
  const token = ref(typeof raw === "string" && raw.length <= 512 ? raw : "");
  onMounted(() => {
    if (route.query.token !== undefined) {
      void router.replace({ path: route.path, query: {}, hash: route.hash });
    }
  });
  return token;
}
