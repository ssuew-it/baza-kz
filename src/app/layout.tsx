import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

// Apple devices render SF Pro (system font); Inter is the fallback elsewhere.
const inter = Inter({ subsets: ["latin", "latin-ext"], variable: "--font-inter", display: "swap", axes: ["opsz"] });

export const metadata: Metadata = {
  title: "Baza KZ",
  description: "Baza kontaktów zewnętrznych Samorządu Studentów UEW",
  robots: { index: false, follow: false },
  manifest: "/manifest.webmanifest",
  icons: { icon: [{ url: "/icons/favicon-32.png", sizes: "32x32" }, { url: "/icons/icon-192.png", sizes: "192x192" }], apple: "/icons/apple-touch-icon.png" },
  appleWebApp: { capable: true, title: "Baza KZ", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f2f4f9" },
    { media: "(prefers-color-scheme: dark)", color: "#05070d" },
  ],
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pl" className={inter.variable}>
      <body>
        <div className="ambient" aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="ambient-mark" src="/brand/sygnet.svg" alt="" />
        </div>
        {children}
      </body>
    </html>
  );
}
