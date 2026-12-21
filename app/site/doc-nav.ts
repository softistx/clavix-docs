import { Badge, type DocNavItem } from "@softistx/material/components";
import { createElement } from "react";
import type { Language } from "./languages";
import { GROUPS, isTranslated, PAGES, pageHref } from "./pages";
import { GROUP_TITLES, pageTitle, UI } from "./titles";

/** The sidebar tree from the registry: unwritten pages are listed as « Soon », with no link. */
export function docNavItems(language: Language): DocNavItem[] {
  return GROUPS.map((group) => ({
    id: group,
    title: GROUP_TITLES[language][group] as string,
    items: PAGES.filter((page) => page.group === group).map(
      (page): DocNavItem => ({
        id: page.id,
        title: pageTitle(page.id, language),
        label: pageTitle(page.id, language),
        ...(page.ready && isTranslated(page, language)
          ? { href: pageHref(page, language) }
          : {
              disabled: true,
              badge: createElement(Badge, null, UI[language].soon),
            }),
      }),
    ),
  }));
}
