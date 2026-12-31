import type { RouteLocationNormalizedLoaded } from "vue-router";

import {
  createPublishingPage,
  createPublishingPost,
  getPublishingPage,
  getPublishingPost,
  listPublishingPages,
  listPublishingPosts,
  updatePublishingPage,
  updatePublishingPost,
  type PublishingContent,
  type PublishingContentListItem,
  type PublishingContentListQuery,
} from "@/modules/publishing/api/content.client";
import {
  listPublishingRevisions,
  rollbackPublishingRevision,
  type PublishingRevision,
} from "@/modules/publishing/api/revisions.client";
import {
  cancelPublishingSchedule,
  createPublishingSchedule,
  listPublishingSchedules,
} from "@/modules/publishing/api/schedules.client";
import { issuePublishingPreview } from "@/modules/publishing/api/preview.client";
import { transitionPublishingWorkflow } from "@/modules/publishing/api/workflow.client";
import type { ContentMutation } from "@/modules/publishing/schemas/content.schema";
import type { APIClient } from "@/shared/api/client";
import type { CMSRouteAdapter } from "@/app/router/cms/CMSRouteLoader.vue";
import { libraryImages } from "@/app/router/cms/adapters/library-images";
import { loadLocaleOptions, localeCodeFromRoute } from "@/app/router/cms/adapters/locales";

type CMSRoute = RouteLocationNormalizedLoaded;

function localeFromRoute(route: CMSRoute): string {
  return localeCodeFromRoute(route);
}

export async function listAllContent(client: APIClient, locale: string): Promise<PublishingContentListItem[]> {
  const query: PublishingContentListQuery = { locale, limit: 100 };
  const [pages, posts] = await Promise.all([
    listPublishingPages(client, query),
    listPublishingPosts(client, query),
  ]);
  return [...pages.items, ...posts.items].sort((left, right) =>
    right.updated_at.localeCompare(left.updated_at),
  );
}

export function contentListAdapter(client: APIClient, route: CMSRoute): CMSRouteAdapter {
  return {
    initial: { items: [], locale: localeFromRoute(route) },
    load: async () => {
      const locales = await loadLocaleOptions(client);
      const locale = localeCodeFromRoute(route, locales);
      return { items: await listAllContent(client, locale), locales, locale };
    },
  };
}

async function getContent(client: APIClient, contentID: string, locale: string): Promise<PublishingContent> {
  // Pages and posts share the content ID space; the list does not say which endpoint owns an ID.
  try {
    return await getPublishingPage(client, contentID, locale);
  } catch {
    return getPublishingPost(client, contentID, locale);
  }
}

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
  const locale = localeFromRoute(route);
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
      const content = await getContent(client, contentID, locale);
      kind = content.kind;
      return { initial: toMutation(content, locale) };
    },
  };
}

export function contentEditorAdapter(client: APIClient, route: CMSRoute): CMSRouteAdapter {
  return {
    initial: {
      mode: "create",
      images: () => libraryImages(client),
      initial: { locale: localeFromRoute(route) },
      submit: (input: ContentMutation): Promise<PublishingContent> =>
        input.kind === "post"
          ? createPublishingPost(client, input as Parameters<typeof createPublishingPost>[1])
          : createPublishingPage(client, input as Parameters<typeof createPublishingPage>[1]),
    },
  };
}

export function reviewQueueAdapter(client: APIClient, route: CMSRoute): CMSRouteAdapter {
  return {
    initial: {
      items: [],
      transition: ({ contentID, input }: { contentID: string; input: Parameters<typeof transitionPublishingWorkflow>[2] }) =>
        transitionPublishingWorkflow(client, contentID, input),
    },
    load: async () => {
      const locale = localeFromRoute(route);
      const items = await listAllContent(client, locale);
      return { items: items.filter((item) => item.content_status === "review"), locale };
    },
  };
}

export function revisionHistoryAdapter(client: APIClient, route: CMSRoute, siteUrl?: string): CMSRouteAdapter {
  const contentID = String(route.params.contentID ?? "");
  let current: PublishingContent | undefined;
  return {
    initial: {
      contentID,
      locale: localeFromRoute(route),
      revisions: [],
      preview: siteUrl === undefined ? undefined : async (revision: PublishingRevision) => {
        const { token } = await issuePublishingPreview(client, contentID, { translation_id: revision.translation_id, revision_id: revision.id });
        return `${siteUrl}/${encodeURIComponent(localeFromRoute(route))}/preview/exchange/${encodeURIComponent(token)}`;
      },
      rollback: async (revision: PublishingRevision) => {
        if (!current) throw new Error("Content is not loaded.");
        return rollbackPublishingRevision(client, contentID, revision.id, {
          change_summary: `Rollback to v${revision.source_version}${revision.change_summary ? `: ${revision.change_summary}` : ""}`.slice(0, 1000),
          expected_version: current.translation_version,
          locale_id: current.locale_id,
          translation_id: current.translation_id,
        });
      },
    },
    load: async () => {
      current = await getContent(client, contentID, localeFromRoute(route));
      const result = await listPublishingRevisions(client, contentID, {
        translationId: current.translation_id,
        limit: 100,
      });
      return { revisions: result.items, contentVersion: current.translation_version };
    },
  };
}

export function schedulesAdapter(client: APIClient): CMSRouteAdapter {
  return {
    initial: {
      schedules: [],
      createSchedule: (input: Parameters<typeof createPublishingSchedule>[1]) => createPublishingSchedule(client, input),
      cancelSchedule: (scheduleID: string) => cancelPublishingSchedule(client, scheduleID),
    },
    load: async () => {
      const locales = await loadLocaleOptions(client);
      const codes = locales.length > 0 ? locales.map((locale) => locale.code) : ["en"];
      const [schedules, ...content] = await Promise.all([
        listPublishingSchedules(client, { limit: 100 }),
        ...codes.map((code) => listAllContent(client, code).catch(() => [])),
      ]);
      return { schedules: schedules.items, content: content.flat() };
    },
  };
}
