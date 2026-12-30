import type { Metadata, Viewport } from 'next';
import { Manrope } from 'next/font/google';
import Script from 'next/script';

import { ProfileBootstrap, StoreProvider, ThemeProvider } from '@/lib/app/providers';
import { THEME_BOOT_SCRIPT } from '@/lib/shared/lib/theme/theme-preference';
import { YANDEX_MAPS_SCRIPT_URL } from '@/lib/shared/config/yandex-maps';
import './globals.css';

const manrope = Manrope({
  variable: '--font-manrope',
  subsets: ['latin', 'cyrillic'],
});

export const metadata: Metadata = {
  title: {
    default: 'Курьеръ',
    template: '%s | Курьеръ',
  },
  description: 'Курьеръ — управление доставками',
};

export const viewport: Viewport = {
  viewportFit: 'cover',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ru"
      className={`${manrope.variable} h-full antialiased bg-page`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOT_SCRIPT }} />
      </head>
      <body className={`${manrope.className} min-h-full bg-page text-text`}>
        {YANDEX_MAPS_SCRIPT_URL ? (
          <Script src={YANDEX_MAPS_SCRIPT_URL} strategy="beforeInteractive" />
        ) : null}
        <ThemeProvider>
          <StoreProvider>
            <ProfileBootstrap>{children}</ProfileBootstrap>
          </StoreProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
