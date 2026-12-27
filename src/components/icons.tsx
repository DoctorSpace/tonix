const paths = {
  today: 'M4 6h16v14H4zM4 10h16M8 3v5M16 3v5M9 15l2 2 4-4',
  report: 'M4 20h16M7 20v-6M12 20V5M17 20v-9',
  exercises: 'M9 12h6M6 7h3v10H6zM15 7h3v10h-3zM3 10v4M21 10v4',
  kettlebell:
    'M12 9a6 6 0 1 0 0 12 6 6 0 1 0 0-12M8.5 10l-1-4a2 2 0 0 1 2-2h5a2 2 0 0 1 2 2l-1 4',
  settings: 'M4 8h8M16 8h4M4 16h4M12 16h8M12 8a2 2 0 1 0 4 0 2 2 0 1 0-4 0M8 16a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
  theme: 'M12 8a4 4 0 1 0 0 8 4 4 0 1 0 0-8M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4',
  reset: 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13',
  cloud: 'M7 18a4 4 0 0 1-.5-8 6 6 0 0 1 11.4 1.5A3.3 3.3 0 0 1 17.5 18z',
  info: 'M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18M12 11v5M12 7.5v.5',
  plan: 'M4 6l1.5 1.5L8 5M4 12l1.5 1.5L8 11M4 18l1.5 1.5L8 17M12 6.5h8M12 12.5h8M12 18.5h8',
  drag: 'M5 9h14M5 15h14',
  up: 'M6 15l6-6 6 6',
  down: 'M6 9l6 6 6-6',
  add: 'M12 5v14M5 12h14',
  remove: 'M6 6l12 12M18 6L6 18',
};

export function Icon({ name }: { name: keyof typeof paths }) {
  return (
    <svg
      width={24}
      height={24}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={paths[name]} />
    </svg>
  );
}
