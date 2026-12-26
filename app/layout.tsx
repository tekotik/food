import type { Metadata, Viewport } from 'next';
import { Golos_Text, Rubik } from 'next/font/google';
import './globals.css';

const golosText = Golos_Text({
  subsets: ['cyrillic', 'latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-golos',
  display: 'swap',
});

const rubik = Rubik({
  subsets: ['cyrillic', 'latin'],
  weight: ['500', '600', '700'],
  variable: '--font-rubik',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Батон — меню и корзина на неделю',
  description:
    'Понятный планировщик домашнего меню и умного списка покупок на неделю под бюджет и цены магазинов рядом с домом.',
  openGraph: {
    title: 'Батон — меню и корзина на неделю',
    description:
      'Узнайте, что купить и приготовить на неделю под ваш бюджет — с умным списком по отделам, заменами и режимом ссобоек.',
    type: 'website',
    locale: 'ru_RU',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Батон — меню и корзина на неделю',
    description:
      'Умный список покупок и меню на 7 дней без переплат и лишних продуктов.',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#F6F4EF',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru" className={`${golosText.variable} ${rubik.variable}`}>
      <body
        suppressHydrationWarning
        className="font-sans bg-[#F6F4EF] text-[#181816] antialiased selection:bg-[#FFF0E5] selection:text-[#C44B00]"
      >
        {children}
      </body>
    </html>
  );
}
