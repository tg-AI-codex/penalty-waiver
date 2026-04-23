import type { Metadata } from 'next';
import { Inter, Source_Serif_4, Noto_Serif_SC } from 'next/font/google';
import { getLocale } from 'next-intl/server';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

const sourceSerif = Source_Serif_4({
  subsets: ['latin'],
  variable: '--font-serif',
  weight: ['400', '500', '600'],
  display: 'swap',
});

const notoSerifSC = Noto_Serif_SC({
  subsets: ['latin'],
  variable: '--font-serif-sc',
  weight: ['400', '500', '600'],
  display: 'swap',
  preload: false,
});

export const metadata: Metadata = {
  title: 'Appeal Counsel · California Traffic Citation Appeals',
  description:
    'Professional, rigorous assistance for contesting California traffic citations under CVC § 40902.',
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = await getLocale();
  return (
    <html
      lang={locale}
      className={`${inter.variable} ${sourceSerif.variable} ${notoSerifSC.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
