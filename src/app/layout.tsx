import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import './globals.css';
export const metadata: Metadata = {
  title: 'Fitsy — Your Digital Wardrobe',
  description: 'Your style. Your wardrobe. Your rules. A private, local-first digital wardrobe and outfit studio.',
  applicationName: 'Fitsy',
  openGraph: { title: 'Fitsy — Your Digital Wardrobe', description: 'A thoughtful home for everything you wear.', type: 'website' },
  icons: { icon: '/favicon.svg' }
};
export const viewport: Viewport = { themeColor: '#f7f5f0', width: 'device-width', initialScale: 1 };
export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
