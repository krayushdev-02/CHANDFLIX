'use client';

import React, { Suspense } from 'react';
import { usePathname } from 'next/navigation';
import Navbar from './Navbar';
import Footer from './Footer';

export default function LayoutWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  // Check if current route is the fullscreen watch player
  const isWatchPlayer = pathname?.startsWith('/watch/');

  return (
    <div className="min-h-screen flex flex-col justify-between bg-black">
      {!isWatchPlayer && (
        <Suspense fallback={<div className="h-16 bg-black"></div>}>
          <Navbar />
        </Suspense>
      )}
      <main className="flex-grow">{children}</main>
      {!isWatchPlayer && <Footer />}
    </div>
  );
}
