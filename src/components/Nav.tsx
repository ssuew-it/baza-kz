import Link from "next/link";

const ICONS = {
  home: "M3 11.5 12 4l9 7.5M5.5 10v10h13V10",
  baza: "M4 5h16v14H4zM4 9h16M9 13h6",
  dlugo: "M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z",
  ustawienia: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1",
} as const;

export type NavItem = { href: string; label: string; icon: keyof typeof ICONS };

export const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "Start", icon: "home" },
  { href: "/baza", label: "Baza KZ", icon: "baza" },
  { href: "/dlugoterminowe", label: "Długoterminowe", icon: "dlugo" },
  { href: "/ustawienia", label: "Ustawienia", icon: "ustawienia" },
];

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

export function TopNav({ items = NAV_ITEMS, pathname }: { items?: NavItem[]; pathname: string }) {
  return (
    <nav className="topnav" aria-label="Główna nawigacja">
      {items.map((item) => (
        <Link key={item.href} href={item.href} aria-current={isActive(pathname, item.href) ? "page" : undefined}>
          {item.label}
        </Link>
      ))}
    </nav>
  );
}

export function BottomNav({ items = NAV_ITEMS, pathname }: { items?: NavItem[]; pathname: string }) {
  return (
    <nav className="bottomnav" aria-label="Główna nawigacja">
      {items.map((item) => (
        <Link key={item.href} href={item.href} aria-current={isActive(pathname, item.href) ? "page" : undefined}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
            <path d={ICONS[item.icon]} />
          </svg>
          {item.label}
        </Link>
      ))}
    </nav>
  );
}
