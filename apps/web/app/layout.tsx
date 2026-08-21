import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import '@fontsource-variable/nunito-sans';
import { PwaRuntime } from '../components/pwa/PwaRuntime';
import './globals.css';

export const metadata: Metadata = {
  title: 'Chris Save',
  description: 'Your Life. Your Sim.',
  manifest: '/manifest.webmanifest',
  applicationName: 'Chris Save',
  appleWebApp: { capable: true, title: 'Chris Save', statusBarStyle: 'black-translucent' },
  icons: {
    icon: [{ url: '/icons/favicon-48.png', type: 'image/png', sizes: '48x48' }, { url: '/icons/icon-192.png', type: 'image/png', sizes: '192x192' }],
    apple: [{ url: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' }]
  }
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#071b3f', colorScheme: 'light dark' };

const appearanceScript = `(()=>{try{const raw=localStorage.getItem('chris-save-appearance-v1');const p=raw?JSON.parse(raw):{};const mode=['light','dark'].includes(p.theme_mode)?p.theme_mode:(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');const root=document.documentElement;root.dataset.theme=mode;root.dataset.themeMode=p.theme_mode||'system';root.dataset.font=p.font_choice||'nunito';root.dataset.accent=p.accent_choice||'emerald';root.dataset.haptics=String(Boolean(p.haptics_enabled));root.dataset.reduceMotion=String(Boolean(p.reduce_motion));root.style.colorScheme=mode;}catch{}})();`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: appearanceScript }}/></head>
      <body>{children}<PwaRuntime /></body>
    </html>
  );
}
