import type { Metadata } from 'next';
import { Cormorant, Inter } from 'next/font/google';
import './globals.css';
import TanStackProvider from "@/components/TanStackProvider/TanStackProvider";
import Header from '@/components/Header/Header';

const interSans = Inter({
  variable: '--font-inter-sans',
  subsets: ['latin'],
});

const cormorantMono = Cormorant({
  variable: '--font-cormorant-sans',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'Gemstone Empire',
  description: 'Board game',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html
      lang="en"
      className={`${interSans.variable} ${cormorantMono.variable}`}
    >
      <body>
        <TanStackProvider>
          <Header />
          {children}
        </TanStackProvider>
      </body>
    </html>
  );
}
