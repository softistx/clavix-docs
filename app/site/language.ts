import { createPageLanguage } from "@softistx/alxia-react-router/document";
import { useRouteLoaderData } from "react-router";
import type { loader as rootLoader } from "~/root";
import { DEFAULT_LANGUAGE, LANGUAGES } from "./languages";

/** The page's language, from the root loader (resolved from the URL by `app/server.ts`). */
export const { pageLanguage, metaLanguage } = createPageLanguage({
  languages: LANGUAGES,
  fallback: DEFAULT_LANGUAGE,
});

export function usePageLanguage() {
  return pageLanguage(useRouteLoaderData<typeof rootLoader>("root")?.language);
}
