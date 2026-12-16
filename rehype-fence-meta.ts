type HastNode = {
  type: string;
  tagName?: string;
  properties?: Record<string, unknown>;
  data?: { meta?: string | null };
  children?: HastNode[];
};

/** `filename="a.ts"`, `title="x"` and `label="y"` in a fence's meta, in order. */
const KEYS = ["filename", "title", "label"] as const;

function parseMeta(meta: string): Record<string, string> {
  const found: Record<string, string> = {};
  for (const key of KEYS) {
    const match = new RegExp(`${key}=(?:"([^"]*)"|'([^']*)'|(\\S+))`).exec(
      meta,
    );
    const value = match?.[1] ?? match?.[2] ?? match?.[3];
    if (value !== undefined) found[key] = value;
  }
  // A bare word is the tab's label: ```bash curl
  if (!found.label && !found.title && !found.filename) {
    const bare = meta.trim();
    if (bare) found.label = bare;
  }
  return found;
}

function walk(node: HastNode) {
  if (node.tagName === "code" && node.data?.meta) {
    node.properties = { ...node.properties, ...parseMeta(node.data.meta) };
  }
  for (const child of node.children ?? []) walk(child);
}

/**
 * Forwards a fence's meta to its `code` element's props, where material's
 * `CodeBlock` and `CodeGroup` read `filename`, `title` and `label`.
 */
export function rehypeFenceMeta() {
  return (tree: HastNode) => walk(tree);
}
