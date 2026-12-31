import type { PublishingContent } from "@/modules/publishing/api/content.client";

type ContentStatus = PublishingContent["content_status"];
type BadgeVariant = "neutral" | "info" | "success" | "warning" | "danger";

const variants: Record<ContentStatus, BadgeVariant> = {
  draft: "neutral",
  review: "warning",
  scheduled: "info",
  published: "success",
  archived: "neutral",
};

/** Badge colour for a content status. The status word is always shown too, so colour is never the only signal. */
export function contentStatusVariant(status: ContentStatus): BadgeVariant {
  return variants[status];
}

/** Content screens are per language; the code rides along in the query so a reload opens the same translation. */
export function contentEditPath(item: Pick<PublishingContent, "content_id">, locale: string): string {
  return `/publishing/content/${encodeURIComponent(item.content_id)}?locale=${encodeURIComponent(locale)}`;
}

export function contentHistoryPath(item: Pick<PublishingContent, "content_id">, locale: string): string {
  return `/publishing/content/${encodeURIComponent(item.content_id)}/revisions?locale=${encodeURIComponent(locale)}`;
}

export interface ContentLanguage {
  code: string;
  name: string;
  exists: boolean;
}

/** Opens the form for a new language, filled with the text of the language it starts from. */
export function contentTranslatePath(contentID: string, from: string, locale: string): string {
  return `/publishing/content/new?${new URLSearchParams({ locale, translate: contentID, from }).toString()}`;
}

export const publishingTabs = [
  { to: "/publishing/content", key: "publishing.tabs.content" },
  { to: "/publishing/review", key: "publishing.tabs.review" },
  { to: "/publishing/schedules", key: "publishing.tabs.schedules" },
] as const;
