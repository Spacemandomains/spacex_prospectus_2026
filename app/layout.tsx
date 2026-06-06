import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'SpaceX IPO Prospectus 2026 — AI Q&A',
  description: 'Ask questions about the SpaceX IPO prospectus using Claude AI',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-spacex-black text-spacex-light antialiased">
        {children}
      </body>
    </html>
  );
}
