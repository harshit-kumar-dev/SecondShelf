import type { Metadata } from 'next';
import { Suspense } from 'react';
import './globals.css';
import { MarketplaceProvider } from '@/context/MarketplaceContext';
import Sidebar from '@/components/Sidebar';
import TopNavbar from '@/components/TopNavbar';

export const metadata: Metadata = {
  title: 'SecondShelf - Student Second-Hand Marketplace',
  description: 'Buy, sell, and exchange textbooks, electronics, and dorm essentials with fellow campus students.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <MarketplaceProvider>
          <div className="app-container">
            {/* Sage Green Left Sidebar wrapped in Suspense for usePathname */}
            <Suspense fallback={<aside className="sidebar"></aside>}>
              <Sidebar />
            </Suspense>

            {/* Main Content Area */}
            <div className="main-wrapper">
              <Suspense fallback={<header className="top-navbar"></header>}>
                <TopNavbar />
              </Suspense>
              <main>
                <Suspense fallback={<div className="page-container">Loading...</div>}>
                  {children}
                </Suspense>
              </main>
            </div>
          </div>
        </MarketplaceProvider>
      </body>
    </html>
  );
}
