import {
  ActionCard,
  DocPage,
  docMdxComponents,
  ResponsiveGrid,
  Typography,
} from "@softistx/material/components";
import { Link, useLocation } from "react-router";
import { pageModule } from "~/site/content";
import { pageToc } from "~/site/content.server";
import { usePageLanguage } from "~/site/language";
import { pageMeta } from "~/site/page-meta";
import { HOME_ID, matchPath, pageHref, readyPages } from "~/site/pages";
import { pageTitle, UI } from "~/site/titles";
import type { Route } from "./+types/article";

/** The page a URL names: the registry's routes only reach a ready page. */
function pageOf(pathname: string) {
  const match = matchPath(pathname);
  if (!match) throw new Response("Not found", { status: 404 });
  return match;
}

export function loader({ request }: Route.LoaderArgs) {
  const { page, language } = pageOf(new URL(request.url).pathname);
  // The home page has no outline: no TOC panel there.
  return { toc: page.id === HOME_ID ? [] : pageToc(page, language) };
}

export function meta(args: Route.MetaArgs) {
  return pageMeta(matchPath(args.location.pathname)?.page)(args);
}

export default function Article() {
  const language = usePageLanguage();
  const { pathname } = useLocation();
  const { page } = pageOf(pathname);
  const module = pageModule(page, language);
  if (!module) throw new Response("Not found", { status: 404 });
  const Content = module.default;
  const isHome = page.id === HOME_ID;

  return (
    <DocPage
      title={pageTitle(page.id, language)}
      description={module.description}
      updatedAt={module.updated}
    >
      <Content components={docMdxComponents} />
      {isHome ? (
        <nav aria-label={pageTitle(page.id, language)}>
          <ResponsiveGrid minItem="lg" gap="md" fit>
            {readyPages()
              .filter((p) => p.id !== HOME_ID)
              .map((p) => (
                <ActionCard
                  key={p.id}
                  title={pageTitle(p.id, language)}
                  description={pageModule(p, language)?.description}
                  titleLink={<Link to={pageHref(p, language)} />}
                  withIndicator={false}
                />
              ))}
          </ResponsiveGrid>
        </nav>
      ) : null}
      {/* Temporary, until material#7569: Doc has no footer slot, so the icon licence credit ends every page. */}
      <Typography as="p" variant="body-sm" tone="muted" className="mt-12">
        {UI[language].credits}
      </Typography>
    </DocPage>
  );
}
