"use client";

import { usePathname } from "next/navigation";
import { BottomNav, TopNav, type NavItem } from "./Nav";

export function ActiveTopNav({ items }: { items?: NavItem[] }) {
  return <TopNav items={items} pathname={usePathname()} />;
}

export function ActiveBottomNav({ items }: { items?: NavItem[] }) {
  return <BottomNav items={items} pathname={usePathname()} />;
}
