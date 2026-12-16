/**
 * Small stroke icon set (16px grid, 1.6 stroke). Inline so the prototype
 * has no icon-library dependency.
 */
const paths: Record<string, React.ReactNode> = {
  arrow: <path d="M3 8h10M9 4l4 4-4 4" />,
  arrowLeft: <path d="M13 8H3M7 4 3 8l4 4" />,
  check: <path d="m3.5 8.5 3 3 6-7" />,
  plus: <path d="M8 3v10M3 8h10" />,
  close: <path d="m4 4 8 8M12 4l-8 8" />,
  menu: <path d="M2.5 4.5h11M2.5 8h11M2.5 11.5h11" />,
  chevron: <path d="m6 4 4 4-4 4" />,
  chevronDown: <path d="m4 6 4 4 4-4" />,
  lock: (
    <>
      <rect x="3" y="7" width="10" height="7" rx="2" />
      <path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" />
    </>
  ),
  shield: <path d="M8 1.8 13 3.6v4.1c0 3-2.1 5.5-5 6.5-2.9-1-5-3.5-5-6.5V3.6L8 1.8Z" />,
  shieldCheck: (
    <>
      <path d="M8 1.8 13 3.6v4.1c0 3-2.1 5.5-5 6.5-2.9-1-5-3.5-5-6.5V3.6L8 1.8Z" />
      <path d="m5.6 8 1.7 1.7 3.1-3.3" />
    </>
  ),
  doc: (
    <>
      <path d="M4 1.8h5.2L12.5 5v9.2H4z" />
      <path d="M9 1.8V5h3.5M6 8.5h4.5M6 11h3" />
    </>
  ),
  pen: <path d="m10.5 2.5 3 3L6 13H3v-3l7.5-7.5Z" />,
  user: (
    <>
      <circle cx="8" cy="5.5" r="2.8" />
      <path d="M2.8 14c.7-2.6 2.8-4 5.2-4s4.5 1.4 5.2 4" />
    </>
  ),
  users: (
    <>
      <circle cx="6" cy="5.5" r="2.5" />
      <path d="M1.5 13.5c.6-2.3 2.4-3.6 4.5-3.6s3.9 1.3 4.5 3.6M10.5 3.2a2.5 2.5 0 0 1 0 4.8M12 9.9c1.3.5 2.2 1.6 2.6 3.1" />
    </>
  ),
  building: (
    <>
      <path d="M2.5 14V3.5l6-1.7V14M8.5 6h5v8" />
      <path d="M1.5 14h13M5 6h1M5 8.5h1M5 11h1M11 8.5h.01M11 11h.01" />
    </>
  ),
  phone: <path d="M5.5 2.2 3.3 2.5c-.5.1-.9.6-.8 1.1.6 5 4.6 9 9.6 9.6.5.1 1-.3 1.1-.8l.3-2.2-2.8-1.3-1.4 1.4C7.8 9.6 6.4 8.2 5.7 6.7l1.4-1.4-1.6-3.1Z" />,
  mail: (
    <>
      <rect x="1.8" y="3.2" width="12.4" height="9.6" rx="2" />
      <path d="m2.5 4.5 5.5 4 5.5-4" />
    </>
  ),
  clock: (
    <>
      <circle cx="8" cy="8" r="6" />
      <path d="M8 4.8V8l2.2 1.6" />
    </>
  ),
  calendar: (
    <>
      <rect x="2" y="3" width="12" height="11" rx="2" />
      <path d="M2 6.5h12M5.5 1.8v2.4M10.5 1.8v2.4" />
    </>
  ),
  chart: <path d="M2 13.5h12M3.5 11l3-3.5 2.5 2 4-5" />,
  bars: <path d="M3 13V8M6.5 13V4M10 13V9.5M13.5 13V6" />,
  scale: (
    <>
      <path d="M8 2v12M4 14h8M3 4.5h10" />
      <path d="m3 4.5-2 4.5c.6 1 1.3 1.4 2 1.4s1.4-.4 2-1.4L3 4.5ZM13 4.5 11 9c.6 1 1.3 1.4 2 1.4s1.4-.4 2-1.4l-2-4.5Z" />
    </>
  ),
  card: (
    <>
      <rect x="1.8" y="3.5" width="12.4" height="9" rx="2" />
      <path d="M1.8 6.5h12.4M4.5 10h2.5" />
    </>
  ),
  home: <path d="M2.5 7.2 8 2.5l5.5 4.7V14h-3.6v-4H6.1v4H2.5z" />,
  folder: <path d="M1.8 4.2c0-.6.5-1 1-1h3.4l1.5 1.6h5.5c.6 0 1 .4 1 1v6.9c0 .6-.4 1-1 1H2.8c-.5 0-1-.4-1-1V4.2Z" />,
  settings: (
    <>
      <circle cx="8" cy="8" r="2.2" />
      <path d="M8 1.5v1.8M8 12.7v1.8M14.5 8h-1.8M3.3 8H1.5M12.6 3.4l-1.3 1.3M4.7 11.3l-1.3 1.3M12.6 12.6l-1.3-1.3M4.7 4.7 3.4 3.4" />
    </>
  ),
  chat: <path d="M2 3.5c0-.6.4-1 1-1h10c.6 0 1 .4 1 1v7c0 .6-.4 1-1 1H6.5L3.5 14v-2.5H3c-.6 0-1-.4-1-1v-7Z" />,
  info: (
    <>
      <circle cx="8" cy="8" r="6" />
      <path d="M8 7.2v3.8M8 5h.01" />
    </>
  ),
  alert: (
    <>
      <path d="M8 2 14.5 13.5h-13L8 2Z" />
      <path d="M8 6.5v3.2M8 11.7h.01" />
    </>
  ),
  download: <path d="M8 2v8.5M4.5 7 8 10.5 11.5 7M2.5 13.5h11" />,
  upload: <path d="M8 10.5V2M4.5 5.5 8 2l3.5 3.5M2.5 13.5h11" />,
  logout: <path d="M6 2.5H3.5c-.6 0-1 .4-1 1v9c0 .6.4 1 1 1H6M10 11l3-3-3-3M13 8H6" />,
  eye: (
    <>
      <path d="M1.5 8S4 3.5 8 3.5 14.5 8 14.5 8 12 12.5 8 12.5 1.5 8 1.5 8Z" />
      <circle cx="8" cy="8" r="2" />
    </>
  ),
  eyeOff: <path d="M2 2l12 12M6.6 3.7c.4-.1.9-.2 1.4-.2 4 0 6.5 4.5 6.5 4.5s-.6 1.1-1.7 2.2M4.3 4.9C2.6 6.1 1.5 8 1.5 8S4 12.5 8 12.5c1 0 1.9-.3 2.7-.7M6.6 6.7a2 2 0 0 0 2.7 2.7" />,
  revoke: (
    <>
      <circle cx="8" cy="8" r="6" />
      <path d="M3.8 3.8l8.4 8.4" />
    </>
  ),
  bolt: <path d="M9 1.5 3.5 9H8l-1 5.5L12.5 7H8l1-5.5Z" />,
  sparkle: <path d="M8 1.8 9.4 6.6 14.2 8 9.4 9.4 8 14.2 6.6 9.4 1.8 8l4.8-1.4L8 1.8Z" />,
  fax: (
    <>
      <path d="M4 6V2h6l2 2v2" />
      <rect x="2" y="6" width="12" height="6.5" rx="1.5" />
      <path d="M4.5 12.5V14h7v-1.5M5 9h.01M7.5 9h3.5" />
    </>
  ),
  search: (
    <>
      <circle cx="7" cy="7" r="4.5" />
      <path d="m10.5 10.5 3.5 3.5" />
    </>
  ),
  external: <path d="M9.5 2.5h4v4M13.5 2.5 7 9M12 9.5v3c0 .6-.4 1-1 1H3.5c-.6 0-1-.4-1-1V5c0-.6.4-1 1-1h3" />,
};

export type IconName = keyof typeof paths;

export default function Icon({ name, size = 16, className, title }: { name: IconName | string; size?: number; className?: string; title?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden={title ? undefined : true}
      role={title ? "img" : undefined}
    >
      {title ? <title>{title}</title> : null}
      {paths[name] ?? null}
    </svg>
  );
}
