import Link from "next/link";
import { Building2, Handshake, House, Settings } from "lucide-react";
import type { ComponentType, SVGProps } from "react";

export type NavItem = { href: string; label: string; short: string; Icon: ComponentType<SVGProps<SVGSVGElement>> };

export const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "Start", short: "Start", Icon: House },
  { href: "/baza", label: "Baza kontaktów", short: "Baza", Icon: Building2 },
  { href: "/dlugoterminowe", label: "Współprace długoterminowe", short: "Partnerzy", Icon: Handshake },
  { href: "/ustawienia", label: "Ustawienia", short: "Ustawienia", Icon: Settings },
];

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  if (href === "/baza") {
    return ["/baza", "/firma", "/kontakt", "/projekt", "/zgloszenia"].some((p) => pathname.startsWith(p));
  }
  if (href === "/ustawienia") return ["/ustawienia", "/dziennik"].some((p) => pathname.startsWith(p));
  return pathname.startsWith(href);
}

export function TopNav({ pathname }: { pathname: string }) {
  return (
    <nav className="segmented" aria-label="Główna nawigacja">
      {NAV_ITEMS.slice(0, 3).map(({ href, label, Icon }) => (
        <Link key={href} href={href} aria-current={isActive(pathname, href) ? "page" : undefined}>
          <Icon aria-hidden="true" />
          {label}
        </Link>
      ))}
    </nav>
  );
}

export function TabBar({ pathname }: { pathname: string }) {
  return (
    <nav className="tabbar" aria-label="Główna nawigacja">
      {NAV_ITEMS.map(({ href, short, Icon }) => (
        <Link key={href} href={href} aria-current={isActive(pathname, href) ? "page" : undefined}>
          <Icon aria-hidden="true" strokeWidth={isActive(pathname, href) ? 2.2 : 1.8} />
          {short}
        </Link>
      ))}
    </nav>
  );
}
