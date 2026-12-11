// Line icons for the "In numbers" sections. The drawings come from Yumemi-san's mockup
// (24px box, 1.8px stroke) and are inlined, so the page needs no icon package.
const ICONS: Record<string, React.ReactNode> = {
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  users: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" />
    </>
  ),
  building: <path d="M3 21V9l6-3v15M9 21V4l12 4v13M2 21h20M13 11h4M13 15h4" />,
  globe: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" />
    </>
  ),
  box: <path d="M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10" />,
  truck: (
    <>
      <path d="M2 6h12v10H2zM14 10h4l3 3v3h-7" />
      <circle cx="7" cy="18" r="2" />
      <circle cx="17" cy="18" r="2" />
    </>
  ),
  leaf: <path d="M20 4C9 4 4 9 4 15c0 2 1 4 1 4s2 1 4 1c6 0 11-5 11-16zM4 20c3-6 7-9 11-11" />,
  star: <path d="M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8 6.6 19.7l1.1-6.1L3.2 9.4l6.1-.8z" />,
};

/** Icon names offered by the content: see SECTIONS in src/content/pages/in-numbers.ts */
export default function StatIcon({ name, className = "size-[30px]" }: { name: string; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {ICONS[name] ?? <circle cx="12" cy="12" r="3" />}
    </svg>
  );
}
