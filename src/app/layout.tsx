import type { Metadata, Viewport } from 'next';
import { Fraunces, Plus_Jakarta_Sans } from 'next/font/google';
import { PublicLayoutWrapper } from '@/components/layout/PublicLayoutWrapper';
import { LanguageProvider } from '@/components/providers/LanguageProvider';
import { getSiteUrl } from '@/lib/siteConfig';
import './globals.css';

const scrapbookSerif = Fraunces({
  variable: '--font-scrapbook-serif',
  subsets: ['latin'],
  weight: ['400', '600', '700'],
  style: ['normal', 'italic'],
});

const bodySans = Plus_Jakarta_Sans({
  variable: '--font-body-sans',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
});

const siteUrl = getSiteUrl();

export const viewport: Viewport = {
  themeColor: '#F8E8EE',
  width: 'device-width',
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  applicationName: "Oniel's Diary",
  title: {
    default: "Oniel's Diary — Ohyul Kwon Digital Scrapbook",
    template: "%s | Oniel's Diary",
  },
  description:
    'A little scrapbook of everything that makes me, me. Bilingual pastel digital diary for Ohyul Kwon (Oniel).',
  keywords: [
    "Oniel's Diary",
    'Ohyul Kwon',
    'Oniel',
    'Digital Scrapbook',
    'Pastel Diary',
  ],
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Oniel Diary',
  },
  openGraph: {
    type: 'website',
    url: siteUrl,
    siteName: "Oniel's Diary",
    title: "Oniel's Diary — Ohyul Kwon Digital Scrapbook",
    description:
      'A cozy pastel digital scrapbook of memories, playlists, moodboards, fun facts, mini quiz, and letters for Ohyul Kwon (Oniel).',
    locale: 'en_US',
    alternateLocale: ['id_ID'],
  },
  twitter: {
    card: 'summary_large_image',
    title: "Oniel's Diary — Ohyul Kwon Digital Scrapbook",
    description:
      'A little scrapbook of everything that makes me, me. Bilingual pastel digital diary for Ohyul Kwon (Oniel).',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html
      lang="en"
      className={`${scrapbookSerif.variable} ${bodySans.variable} h-full antialiased`}
    >
      <body className="scrapbook-dot-paper min-h-full flex flex-col text-dark-text">
        <LanguageProvider>
          <PublicLayoutWrapper>{children}</PublicLayoutWrapper>
        </LanguageProvider>
      </body>
    </html>
  );
}