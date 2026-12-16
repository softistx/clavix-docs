import { SITE_NAME } from "./titles";

/** The mark and the name, both painted with the theme's primary. */
export function Logotype() {
  return (
    <span className="inline-flex items-center gap-2 text-primary-text">
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="size-6 shrink-0"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
      >
        <path d="M18.5 7.5A8 8 0 1 0 18.5 16.5" />
        <circle cx="12" cy="12" r="1.8" fill="currentColor" stroke="none" />
      </svg>
      <span className="whitespace-nowrap font-heading text-lg font-bold tracking-tight">
        {SITE_NAME}
      </span>
    </span>
  );
}
