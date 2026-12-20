import { Suspense } from "react";
import type { Metadata } from "next";
import { Alata, Fraunces, Instrument_Sans, Red_Hat_Mono } from "next/font/google";
import { ThemeProvider } from "@/components/theme-provider";
import { I18nProvider } from "@/components/i18n-provider";
import { MotionProvider } from "@/components/motion";
import { WorkspaceSidebar } from "@/components/workspace-shell";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { FloatingAssistantButton } from "@/components/floating-assistant";
import { backend, type Stats } from "@/lib/api";
import { FALLBACK_STATS } from "@/lib/catalog-fallback";
import "./globals.css";

async function loadLayoutStats(): Promise<Stats> {
  try {
    const res = await fetch(backend() + "/api/stats", {
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(2500),
    });
    if (res.ok) {
      return (await res.json()) as Stats;
    }
  } catch {
    // Fall back to bundled stats when backend is unreachable during build
  }
  return FALLBACK_STATS;
}

const fraunces = Fraunces({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-fraunces",
  display: "swap",
});

const instrumentSans = Instrument_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-instrument-sans",
  display: "swap",
});

const alata = Alata({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-alata",
  display: "swap",
});

const redHatMono = Red_Hat_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-red-hat-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Schemely — Indian Government Scheme Discovery",
    template: "%s — Schemely",
  },
  description:
    "Discover central and state welfare schemes across 11 Indian languages with voice assistance and explainable eligibility checks.",
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const resolvedStats = await loadLayoutStats();

  return (
    <html
      lang="en-IN"
      suppressHydrationWarning
      className={`${fraunces.variable} ${instrumentSans.variable} ${alata.variable} ${redHatMono.variable}`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('schemely_theme');if(t==='dark'||(!t&&window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches)){document.documentElement.classList.add('dark');document.documentElement.style.colorScheme='dark';}if(localStorage.getItem('schemely_text_scale')==='lg'){document.documentElement.classList.add('text-scale-lg');}}catch(e){}})();`,
          }}
        />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Noto+Sans+Bengali:wght@400;600;700&family=Noto+Sans+Devanagari:wght@400;600;700&family=Noto+Sans+Gujarati:wght@400;600;700&family=Noto+Sans+Gurmukhi:wght@400;600;700&family=Noto+Sans+Kannada:wght@400;600;700&family=Noto+Sans+Malayalam:wght@400;600;700&family=Noto+Sans+Oriya:wght@400;600;700&family=Noto+Sans+Tamil:wght@400;600;700&family=Noto+Sans+Telugu:wght@400;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-editorial-grid text-light-on-surface font-body antialiased selection:bg-green-container selection:text-on-green-container transition-colors duration-200">
        <ThemeProvider>
          <I18nProvider>
            <MotionProvider>
              <div className="min-h-screen flex">
                <Suspense fallback={null}>
                  <WorkspaceSidebar initialStats={resolvedStats} />
                </Suspense>
                <div className="flex-1 min-w-0 flex flex-col">
                  <SiteHeader />
                  <main id="main" className="flex-1 min-w-0">
                    {children}
                  </main>
                  <SiteFooter />
                </div>
                <FloatingAssistantButton />
              </div>
            </MotionProvider>
          </I18nProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
