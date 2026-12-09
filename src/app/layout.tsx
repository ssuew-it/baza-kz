import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

// Apple devices render SF Pro (system font); Inter is the fallback elsewhere.
const inter = Inter({ subsets: ["latin", "latin-ext"], variable: "--font-inter", display: "swap", axes: ["opsz"] });

const site = process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: "Baza KZ",
  description: "Baza kontaktów zewnętrznych Samorządu Studentów UEW",
  robots: { index: false, follow: false },
  manifest: "/manifest.webmanifest",
  icons: { icon: [{ url: "/icons/favicon-32.png", sizes: "32x32" }, { url: "/icons/icon-192.png", sizes: "192x192" }], apple: "/icons/apple-touch-icon.png" },
  appleWebApp: { capable: true, title: "Baza KZ", statusBarStyle: "default" },
  openGraph: {
    title: "Baza KZ",
    description: "Partnerzy i historia kontaktów Samorządu Studentów UEW",
    locale: "pl_PL",
    type: "website",
    images: [{ url: "/og/baza-kz.jpg", width: 1200, height: 630, alt: "Logo Bazy KZ, kontaktów zewnętrznych Samorządu Studentów UEW" }],
  },
  twitter: { card: "summary_large_image", images: ["/og/baza-kz.jpg"] },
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
