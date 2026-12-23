import { DocEmpty, Icon, LinkButton } from "@softistx/material/components";
import { data } from "react-router";
import { usePageLanguage } from "~/site/language";
import { pageMeta } from "~/site/page-meta";
import { HOME_ID, pageById, pageHref } from "~/site/pages";
import { UI } from "~/site/titles";

export function loader() {
  return data(null, { status: 404 });
}

// No page: the 404 title and `noindex`.
export const meta = pageMeta(undefined);

export default function NotFound() {
  const language = usePageLanguage();
  const t = UI[language];
  const home = pageById(HOME_ID);
  return (
    <main id="main" className="mx-auto max-w-2xl p-6">
      <DocEmpty
        title={t.notFound}
        description={t.notFoundText}
        action={
          home ? (
            <LinkButton to={pageHref(home, language)} variant="filled">
              <Icon name="house" aria-hidden />
              {t.home}
            </LinkButton>
          ) : undefined
        }
      />
    </main>
  );
}
