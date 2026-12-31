import type { InjectionKey } from "vue";

/** An uploaded image that a block can show. */
export interface LibraryImage {
  id: string;
  name: string;
  width?: number | undefined;
  height?: number | undefined;
}

export interface LibraryImagePage {
  images: LibraryImage[];
  /** Loads older images, when there are any. */
  more?: (() => Promise<LibraryImagePage>) | undefined;
}

export type LoadLibraryImages = () => Promise<LibraryImagePage>;

/** Provided by the editor screen, so the forms in between do not pass it along. */
export const libraryImagesKey: InjectionKey<LoadLibraryImages | undefined> = Symbol("library-images");
