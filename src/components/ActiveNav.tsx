"use client";

import { usePathname } from "next/navigation";
import { TabBar, TopNav } from "./Nav";

export function ActiveTopNav() {
  return <TopNav pathname={usePathname()} />;
}

export function ActiveTabBar() {
  return <TabBar pathname={usePathname()} />;
}
