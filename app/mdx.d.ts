declare module "*.mdx" {
  import type { ComponentType } from "react";

  /** Meta description of the page. */
  export const description: string;
  /** The date of the last update, `YYYY-MM-DD`. */
  export const updated: string;
  const Content: ComponentType<{ components?: Record<string, unknown> }>;
  export default Content;
}

declare module "*.mdx?raw" {
  const source: string;
  export default source;
}
