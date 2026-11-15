const paths = {
  leaf: (
    <>
      <path d="M20 3C9 2 3 6 4 13c1 7 9 8 13 2 2-3 3-7 3-12Z" />
      <path d="M4 21 16 9M9 16v-5M9 16h5" />
    </>
  ),
  garden: (
    <>
      <path d="M3 20h18M6 20v-5m6 5V9m6 11v-5M12 10C6 10 5 7 5 4c5 0 7 2 7 6Zm0 4c0-6 4-9 8-9 0 5-2 9-8 9Z" />
    </>
  ),
  habits: (
    <>
      <rect x="4" y="3" width="16" height="18" rx="2" />
      <path d="m8 9 1 1 2-3m2 2h3m-8 6 1 1 2-3m2 2h3" />
    </>
  ),
  timer: (
    <>
      <circle cx="12" cy="13" r="8" />
      <path d="M12 9v5l3 2M9 2h6m-3 0v3m6 1 2-2" />
    </>
  ),
  archive: (
    <>
      <path d="M4 9h16v12H4zM3 3h18v6H3zM9 13h6" />
    </>
  ),
  chart: (
    <>
      <path d="M4 3v17h17M8 16v-5m5 5V7m5 9V4" />
    </>
  ),
  settings: (
    <>
      <path d="m9 3-1 3-3 1-2 3 2 3 1 4 3 1 3 3 3-3 4-1 1-4 2-3-2-3-4-1-1-3z" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  plus: <path d="M12 5v14M5 12h14" />,
  search: (
    <>
      <circle cx="10" cy="10" r="6" />
      <path d="m15 15 6 6" />
    </>
  ),
  arrow: <path d="M4 12h16m-6-6 6 6-6 6" />,
  diagonal: <path d="M5 19 19 5M5 5h14v14" />,
  chevron: <path d="m9 5 7 7-7 7" />,
  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" />
    </>
  ),
  moon: <path d="M21 13a9 9 0 0 1-10-10 9 9 0 1 0 10 10Z" />,
  close: <path d="m6 6 12 12M6 18 18 6" />,
  check: <path d="m5 12 4 4L20 5" />,
  water: (
    <>
      <path d="M12 2C9 7 5 11 5 15a7 7 0 0 0 14 0c0-4-4-8-7-13Z" />
      <path d="M9 15a3 3 0 0 0 3 3" />
    </>
  ),
  edit: (
    <>
      <path d="m14 5 5 5M4 20l4-1L21 6l-4-4L4 15z" />
    </>
  ),
  calendar: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M7 2v6m10-6v6M3 11h18M7 15h2m3 0h2m3 0h1" />
    </>
  ),
  download: <path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5" />,
  upload: <path d="M12 16V4m-5 5 5-5 5 5M4 16v5h16v-5" />,
  help: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M9 9a3 3 0 0 1 6 0c0 2-3 2-3 5m0 3h.01" />
    </>
  ),
  more: (
    <>
      <circle cx="5" cy="12" r="1" />
      <circle cx="12" cy="12" r="1" />
      <circle cx="19" cy="12" r="1" />
    </>
  ),
  seed: (
    <>
      <path d="M5 13h14l-2 8H7zM12 13V7m0 2c-5 0-6-3-6-6 5 0 6 3 6 6Zm0 2c0-5 3-7 7-7 0 4-2 7-7 7Z" />
    </>
  ),
  scissors: (
    <>
      <circle cx="6" cy="6" r="3" />
      <circle cx="6" cy="18" r="3" />
      <path d="m8 8 13 13M8 16 21 3" />
    </>
  ),
  pause: (
    <>
      <path d="M7 4h3v16H7zM14 4h3v16h-3z" />
    </>
  ),
  play: <path d="m8 4 13 8-13 8z" />,
  reset: (
    <>
      <path d="M3 3v6h6m-6 0a9 9 0 1 1-1 6" />
    </>
  ),
  trash: (
    <>
      <path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7" />
    </>
  ),
  globe: (
    <>
      <circle cx="12" cy="12" r="9" />
      <ellipse cx="12" cy="12" rx="4" ry="9" />
      <path d="M3 12h18" />
    </>
  ),
  wifi: (
    <>
      <path d="M3 8a15 15 0 0 1 18 0M6 12a10 10 0 0 1 12 0m-9 4a5 5 0 0 1 6 0M12 20h.01" />
    </>
  ),
  book: (
    <>
      <path d="M12 5C8 2 4 3 2 4v16c3-2 7-1 10 1 3-2 7-3 10-1V4c-3-2-7-1-10 1Zm0 0v16" />
    </>
  ),
  flame: (
    <path d="M13 2c1 7-6 7-4 12 2 1 3-3 3-3 5 3 5 9 0 10-7 1-12-8-6-14 0 4 2 4 2 4-1-5 5-6 5-9Z" />
  ),
  file: (
    <>
      <path d="M14 2H4v20h16V8zm0 0v6h6M8 13h8m-8 4h8" />
    </>
  ),
  grid: (
    <>
      <rect x="3" y="3" width="7" height="7" />
      <rect x="14" y="3" width="7" height="7" />
      <rect x="3" y="14" width="7" height="7" />
      <rect x="14" y="14" width="7" height="7" />
    </>
  )
}
export default function Icon({ name, size = 20, className = '', ...props }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      {...props}
    >
      {paths[name] || paths.leaf}
    </svg>
  )
}
