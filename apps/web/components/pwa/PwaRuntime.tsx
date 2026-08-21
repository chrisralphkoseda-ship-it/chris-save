'use client';

import { ArrowClockwise, DownloadSimple, WifiSlash } from '@phosphor-icons/react';
import { useEffect, useState } from 'react';
import { PUBLIC_BUILD_SHA } from '../../lib/public-config';

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
};

export function PwaRuntime() {
  const [installPrompt, setInstallPrompt] = useState<InstallPromptEvent | null>(null);
  const [waiting, setWaiting] = useState<ServiceWorker | null>(null);
  const [online, setOnline] = useState(true);

  useEffect(() => {
    setOnline(navigator.onLine);
    const onlineListener = () => setOnline(true);
    const offlineListener = () => setOnline(false);
    const installListener = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as InstallPromptEvent);
    };
    window.addEventListener('online', onlineListener);
    window.addEventListener('offline', offlineListener);
    window.addEventListener('beforeinstallprompt', installListener);

    let registration: ServiceWorkerRegistration | null = null;
    if ('serviceWorker' in navigator && process.env.NODE_ENV === 'production') {
      void navigator.serviceWorker.register(`/sw.js?build=${encodeURIComponent(PUBLIC_BUILD_SHA)}`, { scope: '/' }).then((next) => {
        registration = next;
        if (next.waiting) setWaiting(next.waiting);
        next.addEventListener('updatefound', () => {
          const worker = next.installing;
          worker?.addEventListener('statechange', () => {
            if (worker.state === 'installed' && navigator.serviceWorker.controller) setWaiting(worker);
          });
        });
      });
    }

    return () => {
      window.removeEventListener('online', onlineListener);
      window.removeEventListener('offline', offlineListener);
      window.removeEventListener('beforeinstallprompt', installListener);
      registration = null;
    };
  }, []);

  async function install() {
    if (!installPrompt) return;
    await installPrompt.prompt();
    await installPrompt.userChoice;
    setInstallPrompt(null);
  }

  function update() {
    waiting?.postMessage({ type: 'SKIP_WAITING' });
    navigator.serviceWorker.addEventListener('controllerchange', () => window.location.reload(), { once: true });
  }

  if (online && !installPrompt && !waiting) return null;
  return <aside className="pwa-runtime" aria-live="polite">
    {!online ? <span><WifiSlash size={17} aria-hidden="true"/>Offline — private state is network-only</span> : null}
    {installPrompt ? <button type="button" onClick={install}><DownloadSimple size={17} aria-hidden="true"/>Install Chris Save</button> : null}
    {waiting ? <button type="button" onClick={update}><ArrowClockwise size={17} aria-hidden="true"/>Update available</button> : null}
  </aside>;
}
