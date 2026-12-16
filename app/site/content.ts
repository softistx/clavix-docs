import type { ComponentType } from "react";
import type { Language } from "./languages";
import type { PageDef } from "./pages";

export type PageModule = {
  default: ComponentType<{ components?: Record<string, unknown> }>;
  description: string;
  updated: string;
};

const MODULES = import.meta.glob<PageModule>("/content/*/*.mdx", {
  eager: true,
});

/** The compiled page of a language: `content/<lang>/<id>.mdx`. */
export function pageModule(page: PageDef, language: Language) {
  return MODULES[`/content/${language}/${page.id}.mdx`];
}
