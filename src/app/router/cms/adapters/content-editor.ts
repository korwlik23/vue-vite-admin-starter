import type { RouteLocationNormalizedLoaded } from "vue-router";

import {
  createPublishingPage,
  createPublishingPost,
  updatePublishingPage,
  updatePublishingPost,
  type PublishingContent,
} from "@/modules/publishing/api/content.client";
import type { ContentLanguage } from "@/modules/publishing/content-status";
import type { ContentMutation } from "@/modules/publishing/schemas/content.schema";
import type { APIClient } from "@/shared/api/client";
import { safeError } from "@/shared/api/errors";
import type { CMSRouteAdapter } from "@/app/router/cms/CMSRouteLoader.vue";
import { libraryImages } from "@/app/router/cms/adapters/library-images";
import { loadLocaleOptions, localeCodeFromRoute } from "@/app/router/cms/adapters/locales";
import { getContent } from "@/app/router/cms/adapters/publishing";

type CMSRoute = RouteLocationNormalizedLoaded;

function toMutation(content: PublishingContent, locale: string): ContentMutation {
  return {
    kind: content.kind,
    content_key: content.content_key,
    translation_id: content.translation_id,
    locale,
    slug: content.slug,
    path: content.path,
    title: content.title,
    excerpt: content.excerpt,
    blocks: content.blocks,
    seo: content.seo,
    geo: content.geo,
    aeo: content.aeo,
    // Updates are checked against the translation's version, not the content item's.
    expected_version: content.translation_version,
  };
}

export function contentEditAdapter(client: APIClient, route: CMSRoute): CMSRouteAdapter {
  const contentID = String(route.params.contentID ?? "");
  const locale = localeCodeFromRoute(route);
  let kind: PublishingContent["kind"] = "page";
  return {
    initial: {
      mode: "edit",
      images: () => libraryImages(client),
      contentID,
      submit: (input: ContentMutation): Promise<PublishingContent> => {
        const request = { ...input, translation_id: input.translation_id ?? "", expected_version: input.expected_version ?? 0 };
        return kind === "post"
          ? updatePublishingPost(client, contentID, request)
          : updatePublishingPage(client, contentID, request);
      },
    },
    load: async () => {
      const [content, languages] = await Promise.all([
        getContent(client, contentID, locale),
        otherLanguages(client, contentID, locale),
      ]);
      kind = content.kind;
      return { initial: toMutation(content, locale), languages };
    },
  };
}

/** Which other languages this content has, so the editor can link to them or offer to add them. */
async function otherLanguages(client: APIClient, contentID: string, locale: string): Promise<ContentLanguage[]> {
  const locales = (await loadLocaleOptions(client)).filter((item) => item.code !== locale);
  return Promise.all(locales.map(async (item) => ({
    code: item.code,
    name: item.name,
    // Only "not found" means missing; after any other failure, offering to add it would be a guess.
    exists: await getContent(client, contentID, item.code).then(() => true, (cause: unknown) => safeError(cause).status !== 404),
  })));
}

export function contentEditorAdapter(client: APIClient, route: CMSRoute): CMSRouteAdapter {
  const contentID = typeof route.query.translate === "string" ? route.query.translate : "";
  return {
    initial: {
      mode: "create",
      images: () => libraryImages(client),
      translation: contentID !== "",
      initial: { locale: localeCodeFromRoute(route) },
      submit: (values: ContentMutation): Promise<PublishingContent> => {
        const input = contentID === "" ? values : { ...values, content_id: contentID };
        return input.kind === "post"
          ? createPublishingPost(client, input as Parameters<typeof createPublishingPost>[1])
          : createPublishingPage(client, input as Parameters<typeof createPublishingPage>[1]);
      },
    },
    ...(contentID === "" ? {} : { load: () => textToTranslate(client, contentID, route) }),
  };
}

/** A new language starts from the text of the language it was opened from. */
async function textToTranslate(client: APIClient, contentID: string, route: CMSRoute): Promise<Record<string, unknown>> {
  const source = await getContent(client, contentID, String(route.query.from ?? ""));
  const text: Partial<ContentMutation> = toMutation(source, localeCodeFromRoute(route));
  delete text.translation_id;
  delete text.expected_version;
  return { initial: text };
}
