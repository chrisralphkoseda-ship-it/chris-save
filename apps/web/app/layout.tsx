import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import '@fontsource-variable/nunito-sans';
import './globals.css';

export const metadata: Metadata = {
  title: 'Chris Save',
  description: 'Your Life. Your Sim.'
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
