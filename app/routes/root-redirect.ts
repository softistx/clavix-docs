import { redirect } from "react-router";
import { DEFAULT_LANGUAGE } from "~/site/languages";

/** `/` goes to the default language, by path only: no cookie, no Accept-Language. */
export function loader() {
  return redirect(`/${DEFAULT_LANGUAGE}`, 302);
}
