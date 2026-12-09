import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Baza KZ",
  description: "Baza kontaktów zewnętrznych Samorządu Studenckiego UEW",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pl" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
