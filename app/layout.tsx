import type { ReactNode } from "react";
import "./globals.css";
import Script from "next/script";

import type { Metadata, Viewport } from "next";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#020617",
};

export const metadata: Metadata = {
  title: "Libros y Manuales Prácticos | Víctor Martínez",
  description:
    "Biblioteca comercial de libros y manuales prácticos sobre respuestas inteligentes, negociación, persuasión y comunicación con autoridad.",
};

import { Suspense } from "react";
import { Providers } from "./providers";
import GA4PageViewTracker from "@/components/GA4PageViewTracker";
import CookieConsentBanner from "@/components/CookieConsentBanner";
import { GA_MEASUREMENT_ID, GOOGLE_ADS_ID } from "@/lib/analytics/gtag";

const ADSENSE_CLIENT_ID = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID;

export default function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <html lang="es" className="dark" suppressHydrationWarning>
      <head>
        {/* Google Tag Manager - head script */}
        <Script id="gtm-head" strategy="beforeInteractive">
          {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','GTM-5RJT8LRJ');`}
        </Script>
        {/* Google Analytics 4 (GA4) + Google Ads (solo si NEXT_PUBLIC_GA_ID está configurado) */}
        {GA_MEASUREMENT_ID ? (
          <>
            <Script id="ga4-init" strategy="beforeInteractive">
              {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
window.gtag = gtag;
gtag('js', new Date());
gtag('set', 'linker', { domains: ['oratoriaefectiva.in', 'www.oratoriaefectiva.in', 'pay.hotmart.com', 'hotmart.com'] });
gtag('config', '${GA_MEASUREMENT_ID}', { send_page_view: false });
${GOOGLE_ADS_ID ? `gtag('config', '${GOOGLE_ADS_ID}');` : ""}`}
            </Script>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
              strategy="afterInteractive"
            />
          </>
        ) : null}
        {/* Google AdSense (solo si NEXT_PUBLIC_ADSENSE_CLIENT_ID está configurado) */}
        {ADSENSE_CLIENT_ID ? (
          <script
            async
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT_ID}`}
            crossOrigin="anonymous"
          />
        ) : null}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Lexend:wght@300;400;500;600;700&display=swap" rel="stylesheet" />
        <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body className="min-h-screen bg-background-light dark:bg-background-dark font-display text-slate-900 dark:text-white antialiased" suppressHydrationWarning>
        {/* Google Tag Manager - noscript fallback (justo después de <body>) */}
        <noscript>
          <iframe
            src="https://www.googletagmanager.com/ns.html?id=GTM-5RJT8LRJ"
            height="0"
            width="0"
            style={{ display: 'none', visibility: 'hidden' }}
          />
        </noscript>
        <Providers>
          <Suspense fallback={null}>
            <GA4PageViewTracker />
          </Suspense>
          {children}
          <CookieConsentBanner />
        </Providers>
      </body>
    </html>
  );
}
