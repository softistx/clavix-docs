import { ISSUER } from "./reference-common";

/** The address to send the browser to after a PAR push. */
export function authorizeUrl(clientId: string, requestUri: string): string {
  const url = new URL(`${ISSUER}/authorize`);
  url.searchParams.set("client_id", clientId);
  url.searchParams.set("request_uri", requestUri);
  return url.toString();
}

/** Reads what the callback received: a code, or the refusal. */
export function readCallback(callback: URL, expectedState: string): string {
  if (callback.searchParams.get("iss") !== ISSUER) {
    throw new Error("the response comes from another issuer");
  }
  if (callback.searchParams.get("state") !== expectedState) {
    throw new Error("state does not match");
  }
  const error = callback.searchParams.get("error");
  if (error !== null) {
    throw new Error(
      `${error}: ${callback.searchParams.get("error_description") ?? ""}`,
    );
  }
  const code = callback.searchParams.get("code");
  if (code === null) throw new Error("no code in the callback");
  return code;
}
