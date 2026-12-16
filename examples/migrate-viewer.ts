export {};

const viewer = await clavix.viewer(request, viewerOf); // viewerOf(send): the app's own query
// ...and on the response: return clavix.withRefreshedCookies(request, response);
// an ended session is a redirect to /sign-in?next=…&expired=1 (GET) or a 401 (other methods)

// Stand-ins for the application's own parts (not shown on the page).
declare const clavix: {
  viewer(request: Request, viewerOf: unknown): Promise<unknown>;
  withRefreshedCookies(request: Request, response: Response): Response;
};
declare const request: Request;
declare const viewerOf: unknown;
declare const response: Response;
