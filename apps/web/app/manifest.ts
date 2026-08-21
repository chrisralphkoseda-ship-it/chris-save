import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/',
    name: 'Chris Save',
    short_name: 'Chris Save',
    description: 'A private, Sims-inspired life-simulation dashboard for your own canonical save.',
    start_url: '/dashboard?source=pwa',
    scope: '/',
    display: 'standalone',
    orientation: 'any',
    background_color: '#f5f7fb',
    theme_color: '#071b3f',
    categories: ['lifestyle', 'productivity'],
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
    ],
    shortcuts: [
      { name: 'Dashboard', short_name: 'Dashboard', url: '/dashboard', icons: [{ src: '/icons/icon-192.png', sizes: '192x192' }] },
      { name: 'Quick log', short_name: 'Log', url: '/dashboard?quick-log=1', icons: [{ src: '/icons/icon-192.png', sizes: '192x192' }] },
      { name: 'Private planner', short_name: 'Planner', url: '/calendar', icons: [{ src: '/icons/icon-192.png', sizes: '192x192' }] }
    ]
  };
}
