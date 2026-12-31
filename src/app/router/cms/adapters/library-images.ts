import { listMediaAssets } from "@/modules/media/api/assets.client";
import type { LibraryImagePage } from "@/modules/publishing/image-library";
import type { APIClient } from "@/shared/api/client";

type Cursor = { updated_at: string; id: string };

/** The images of the media library, newest first. PDFs cannot be shown in a block. */
export async function libraryImages(client: APIClient, after?: Cursor): Promise<LibraryImagePage> {
  const page = await listMediaAssets(client, {
    limit: 100,
    ...(after === undefined ? {} : { afterUpdatedAt: after.updated_at, afterId: after.id }),
  });
  const { next } = page;
  return {
    images: page.items
      .filter((asset) => asset.mime_type.startsWith("image/"))
      .map(({ id, original_name: name, width, height }) => ({ id, name, width, height })),
    more: next ? () => libraryImages(client, next) : undefined,
  };
}
