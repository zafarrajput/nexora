import AskNexoraFloatingPopup from '@/components/AskNexoraFloatingPopup';
import type { Metadata, Viewport } from 'next';
import { Inter, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { InstallPrompt, ServiceWorkerRegister } from '@/components/pwa';
import { I18nProvider } from '@/i18n/provider';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });
const jakarta = Plus_Jakarta_Sans({ subsets: ['latin'], weight: ['600', '700', '800'], variable: '--font-jakarta', display: 'swap' });

export const metadata: Metadata = {
  title: { default: 'NEXORA - Creator Work, Growth & Problem-Solving', template: '%s - NEXORA' },
  description: 'NEXORA is the creator workspace for daily workflow, content planning, growth intelligence, promotions and problem-solving.',
  manifest: '/api/pwa-manifest',
  appleWebApp: { capable: true, statusBarStyle: 'black-translucent', title: 'NEXORA' },
  icons: {
    icon: [{ url: '/icon-192.png', sizes: '192x192', type: 'image/png' }],
    apple: [{ url: '/icon-192.png', sizes: '192x192', type: 'image/png' }],
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#7c5cff',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const htmlClass = [inter.variable, jakarta.variable, 'dark'].join(' ');
  return (
    <html lang="en" className={htmlClass}>
      {process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID && (<script async src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID}`} crossOrigin="anonymous" />)}
      <body className="min-h-screen bg-background font-sans text-foreground antialiased selection:bg-accent/30 selection:text-white">
        <I18nProvider>
          {children}
          <ServiceWorkerRegister />
          <InstallPrompt />
        </I18nProvider>
            <AskNexoraFloatingPopup />
      </body>
    </html>
  );
}


