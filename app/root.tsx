import { alxiaOf } from "@softistx/alxia-react-router";
import {
  CspNonceMeta,
  InlineScript,
  textDirection,
  useNonce,
} from "@softistx/alxia-react-router/document";
import { HydrateLoading, NonceProvider } from "@softistx/material";
import { DocEmpty, IconSpritesProvider } from "@softistx/material/components";
import {
  NxgtThemeProvider,
  THEME_PRESETS,
  themeBootScript,
} from "@softistx/material/themes";
import {
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  useLocation,
  useRouteError,
  useRouteLoaderData,
} from "react-router";
import { pageLanguage } from "~/site/language";
import { languageOfPath } from "~/site/pages";
import { siteUrl } from "~/site/seo";
import { UI } from "~/site/titles";
import type { Route } from "./+types/root";
import "./app.css";

/** Material's no-flash theme script: `lavande`, the built-in default, until the visitor picks a mode. */
const THEME_BOOT = themeBootScript({
  defaultTheme: "lavande",
  themes: THEME_PRESETS.map((theme) => theme.name),
});

/** The request's language, resolved by `app/server.ts` from the URL. */
export function loader({ context }: Route.LoaderArgs) {
  return {
    language: alxiaOf(context).language,
    // The site's origin (`SITE_URL`) for canonical, hreflang and share URLs.
    siteUrl: siteUrl(),
  };
}

export function Layout({ children }: { children: React.ReactNode }) {
  const data = useRouteLoaderData<typeof loader>("root");
  // No loader data (an error replaced the root's route): the URL's language.
  const { pathname } = useLocation();
  const language = pageLanguage(data?.language ?? languageOfPath(pathname));
  const nonce = useNonce();

  return (
    <html
      lang={language}
      dir={textDirection(language)}
      suppressHydrationWarning
    >
      <head>
        <meta charSet="utf-8" />
        <InlineScript code={THEME_BOOT} nonce={nonce} />
        <meta name="color-scheme" content="light dark" />
        <CspNonceMeta />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
        <Links nonce={nonce} />
      </head>
      <body>
        <NonceProvider nonce={nonce}>
          <NxgtThemeProvider defaultTheme="lavande">
            <IconSpritesProvider base="/assets/icons/sprites/" edition="free">
              {children}
            </IconSpritesProvider>
          </NxgtThemeProvider>
        </NonceProvider>
        <ScrollRestoration nonce={nonce} />
        <Scripts nonce={nonce} />
      </body>
    </html>
  );
}

export default function App() {
  return <Outlet />;
}

export function HydrateFallback() {
  return <HydrateLoading />;
}

export function ErrorBoundary() {
  const error = useRouteError();
  const { pathname } = useLocation();
  const t = UI[languageOfPath(pathname)];
  const notFound = isRouteErrorResponse(error) && error.status === 404;
  return (
    <main id="main" className="mx-auto max-w-2xl p-6">
      <DocEmpty
        title={notFound ? t.notFound : t.error}
        description={notFound ? t.notFoundText : undefined}
      />
    </main>
  );
}
