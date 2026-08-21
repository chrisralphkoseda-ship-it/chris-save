import Link from 'next/link';

export default function OfflinePage() {
  return <main className="offline-page">
    <img src="/icons/icon-192.png" width="96" height="96" alt=""/>
    <p>CHRIS SAVE</p>
    <h1>You’re offline</h1>
    <span>Your private save was not cached. Reconnect before reading or changing canonical state.</span>
    <Link href="/dashboard">Try again</Link>
  </main>;
}
