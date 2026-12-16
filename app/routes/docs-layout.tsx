import {
  Doc,
  type DocLinkProps,
  LanguageMenu,
  ThemeToggle,
} from "@softistx/material/components";
import { I18nProvider } from "@softistx/material/i18n";
import {
  Link,
  Outlet,
  useLocation,
  useMatches,
  useNavigate,
} from "react-router";
import { docNavItems } from "~/site/doc-nav";
import { usePageLanguage } from "~/site/language";
import { LANGUAGES } from "~/site/languages";
import { Logotype } from "~/site/logotype";
import {
  HOME_ID,
  type PageDef,
  pageById,
  pageHref,
  switchHref,
} from "~/site/pages";
import { LANGUAGE_LABEL, UI } from "~/site/titles";

/** The library gives its links an `href`; React Router's `Link` wants `to`. */
function RouterLink({ href, ...props }: DocLinkProps) {
  return <Link to={href} {...props} />;
}

/** The frame of every page: material's Doc shell, its outline from the page's loader. */
export default function DocsLayout() {
  const language = usePageLanguage();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const matches = useMatches();
  const toc =
    (
      matches.at(-1)?.loaderData as {
        toc?: React.ComponentProps<typeof Doc>["toc"];
      }
    )?.toc ?? [];
  const t = UI[language];
  const home = pageHref(pageById(HOME_ID) as PageDef, language);

  return (
    <I18nProvider
      key={language}
      initialLanguage={language}
      defaultLanguage={language}
      supportedLanguages={[...LANGUAGES]}
      // The URL owns the language: a never-written key keeps the provider off the visitor's own entry.
      // Temporary, until softistx/material#7582 (no URL-owned language option yet).
      storageKey="docs-language-unused"
    >
      <Doc
        items={docNavItems(language)}
        pathname={pathname}
        toc={toc}
        onNavigate={(href) => navigate(href)}
        linkComponent={RouterLink}
        brand={
          <Link to={home} aria-label={t.homeLabel}>
            <Logotype />
          </Link>
        }
        actions={
          <>
            <LanguageMenu
              current={language}
              label={t.languageMenu}
              languages={LANGUAGES.map((code) => ({
                code,
                label: LANGUAGE_LABEL[code],
                href: switchHref(pathname, code),
              }))}
            />
            <ThemeToggle />
          </>
        }
      >
        <Outlet />
      </Doc>
    </I18nProvider>
  );
}
