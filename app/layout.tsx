// Root Layout for Chandflix.
// Initializes the Inter font, wraps elements in AuthProvider + LayoutWrapper, and defines SEO parameters.

import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { AuthProvider } from '../hooks/useAuth';
import LayoutWrapper from '../components/LayoutWrapper';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
});

export const metadata: Metadata = {
  title: 'Chandflix – Unlimited Movies, Series & Entertainment',
  description: 'Stream premium award-winning movies, TV shows, and anime on demand. Experience AI-powered mood search, multi-language translated subtitles, and smooth 4K HLS playback.',
  keywords: 'OTT streaming, movies, series, watch online, AI recommendations, HLS video, Netflix alternative',
  authors: [{ name: 'Chandflix Dev Team' }],
  openGraph: {
    title: 'Chandflix – Unlimited Movies, Series & Entertainment',
    description: 'Cinematic streaming platform with AI mood-based search and high-fidelity video player controls.',
    url: 'https://chandflix.com',
    type: 'website',
    images: [{ url: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?q=80&w=1200&auto=format&fit=crop' }]
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Chandflix – OTT Streaming Platform',
    description: 'Unlimited movies, TV shows, and originals powered by smart AI recommendations.'
  }
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} h-full dark`}>
      <body className="bg-black text-white h-full antialiased font-sans">
        <AuthProvider>
          <LayoutWrapper>
            {children}
          </LayoutWrapper>
        </AuthProvider>
      </body>
    </html>
  );
}
