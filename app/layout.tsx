import type { Metadata } from 'next';
import './globals.css';
import Script from 'next/script';
import { TranslationProvider } from '@/components/TranslationProvider';
import LeadCapturePopup from '@/components/LeadCapturePopup';

const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID || 'GTM-KNF8G8GH';

export const metadata: Metadata = {
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: '48x48' },
      { url: '/favicon.svg', type: 'image/svg+xml' },
    ],
    apple: '/apple-touch-icon.png',
  },
  manifest: '/site.webmanifest',
  title: {
    default: 'MexicoHomeFinder | Find Your Dream Home in Mexico',
    template: '%s | MexicoHomeFinder',
  },
  description:
    'Discover beautiful properties across Mexico. From colonial gems in San Miguel de Allende to beachfront villas in Puerto Vallarta. Find your perfect home in Mexico.',
  keywords: [
    'Mexico real estate',
    'homes for sale in Mexico',
    'San Miguel de Allende real estate',
    'buy property in Mexico',
    'Mexico homes',
    'expat living Mexico',
    'retire in Mexico',
  ],
  openGraph: {
    title: 'MexicoHomeFinder | Find Your Dream Home in Mexico',
    description:
      'Discover beautiful properties across Mexico. From colonial gems to beachfront villas.',
    url: 'https://mexicohomefinder.com',
    siteName: 'MexicoHomeFinder',
    locale: 'en_US',
    type: 'website',
    images: [
      {
        url: 'https://mexicohomefinder.com/og-image-1200x630.png',
        width: 1200,
        height: 630,
        alt: 'Mexico Home Finder',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    images: ['https://mexicohomefinder.com/og-image-1200x630.png'],
    title: 'MexicoHomeFinder | Find Your Dream Home in Mexico',
    description:
      'Discover beautiful properties across Mexico. From colonial gems to beachfront villas.',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <head>
        {/* Google Tag Manager. The GA4 tag for this site is configured inside the GTM container. */}
        <Script id="gtm" strategy="afterInteractive">
          {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${GTM_ID}');`}
        </Script>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Jost:ital,wght@0,300;0,400;0,500;0,600;1,300&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <noscript>
          <iframe
            src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`}
            height="0"
            width="0"
            style={{ display: 'none', visibility: 'hidden' }}
          />
        </noscript>
        <TranslationProvider>
          {children}
          <LeadCapturePopup />
        </TranslationProvider>
      </body>
    </html>
  );
}
