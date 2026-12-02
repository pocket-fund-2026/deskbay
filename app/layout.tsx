import type { Metadata } from "next";
import { Fraunces, Inter, IBM_Plex_Mono } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { CAFES } from "@/lib/cafes";
import Analytics from "@/components/Analytics";
import CookieConsent from "@/components/CookieConsent";

const GA_MEASUREMENT_ID = "G-89FQDR1XDM";

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  weight: "variable",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const SITE_URL = "https://bombaycafemap.com";

// Counted rather than typed, so the description can't quietly go stale the
// way "starting in Bandra and South Bombay" did once the map went citywide.
const SCORED = CAFES.filter((c) => c.workability !== null).length;

const DESCRIPTION = `${SCORED} Mumbai cafes scored on plug points, wifi, noise and seating, so you know which ones will let you sit for three hours. Every finding cited.`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Bombay Cafe Map: Mumbai cafes you can actually work from",
    template: "%s · Bombay Cafe Map",
  },
  description: DESCRIPTION,
  keywords: [
    "work friendly cafes Mumbai",
    "cafes with wifi Mumbai",
    "laptop friendly cafes Bandra",
    "cafes to work from South Bombay",
    "best cafes Bandra",
    "coworking cafes Mumbai",
  ],
  robots: { index: true, follow: true },
  alternates: { canonical: "/" },
  openGraph: {
    title: "Bombay Cafe Map: Mumbai cafes you can actually work from",
    description: DESCRIPTION,
    url: SITE_URL,
    siteName: "Bombay Cafe Map",
    locale: "en_IN",
    type: "website",
    images: ["/opengraph-image"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Bombay Cafe Map",
    description: DESCRIPTION,
    images: ["/opengraph-image"],
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: "/apple-icon.png",
  },
  manifest: "/manifest.webmanifest",
  verification: { google: "uKGJoLyvBJdHaTySPXTeOr5SqxC9CCnpWwbu28p3G2Y" },
};

const websiteLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${SITE_URL}/#website`,
  name: "Bombay Cafe Map",
  url: SITE_URL,
  publisher: { "@id": `${SITE_URL}/#organization` },
  description:
    "A map of Mumbai cafes scored on wifi, power outlets, noise and seating, expanding across the city.",
  inLanguage: "en-IN",
};

const organizationLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Bombay Cafe Map",
  url: SITE_URL,
  "@id": `${SITE_URL}/#organization`,
  alternateName: ["BombayCafeMap", "Bombay Cafe Map™"],
  slogan: "A table for three hours.",
  // Raster logo: Google's logo guidelines favour PNG/JPG over SVG.
  logo: { "@type": "ImageObject", url: `${SITE_URL}/icon-512.png`, width: 512, height: 512 },
  knowsAbout: ["Work-friendly cafes in Mumbai", "Cafe wifi and power outlets", "Remote work in Mumbai"],
  areaServed: { "@type": "City", name: "Mumbai" },
  description:
    "Bombay Cafe Map ranks Mumbai cafes on how good they are to work from: wifi, power outlets, noise and seating, with every finding cited.",
  contactPoint: {
    "@type": "ContactPoint",
    contactType: "customer support",
    url: `${SITE_URL}/contact`,
    availableLanguage: "English",
  },
  sameAs: ["https://www.instagram.com/bombaycafemap/"],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en-IN"
      className={`${fraunces.variable} ${inter.variable} ${plexMono.variable} h-full`}
    >
      <head>
        {/*
          Runs before first paint so a visitor who chose dark never sees a
          flash of the cream palette while React hydrates. Deliberately
          inline and dependency-free, anything async is already too late.
          No stored choice means no attribute, which leaves the CSS
          prefers-color-scheme rules in charge. next/script's
          beforeInteractive strategy (rather than a plain <script> tag) is
          what guarantees this actually runs before paint/hydration instead
          of only when the initial HTML happens to be parsed by the browser.
        */}
        <Script
          id="theme-init"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{
            __html: `try{var t=localStorage.getItem('theme');if(t==='dark'||t==='light')document.documentElement.dataset.theme=t}catch(e){}`,
          }}
        />
      </head>
      <body className="min-h-dvh font-sans antialiased">
        <Analytics measurementId={GA_MEASUREMENT_ID} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationLd) }}
        />
        {children}
        <CookieConsent />
      </body>
    </html>
  );
}
