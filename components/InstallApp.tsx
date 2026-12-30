'use client';

import { useEffect, useState } from 'react';
import { LogoMark } from './Logo';

const HIDE_KEY = 'aretifi.hideInstall';

/** Registers offline support and offers to put Aretifi on the home screen. */
export default function InstallApp() {
  const [prompt, setPrompt] = useState<any>(null);
  const [ios, setIos] = useState(false);
  const [hidden, setHidden] = useState(true);

  useEffect(() => {
    if ('serviceWorker' in navigator && process.env.NODE_ENV === 'production') navigator.serviceWorker.register('/sw.js').catch(() => {});
    const installed = window.matchMedia('(display-mode: standalone)').matches || (navigator as any).standalone;
    let dismissed = false;
    try {
      dismissed = !!localStorage.getItem(HIDE_KEY);
    } catch {
      /* storage blocked */
    }
    setHidden(!!installed || dismissed);
    setIos(/iPhone|iPad|iPod/.test(navigator.userAgent));
    const onPrompt = (e: Event) => { e.preventDefault(); setPrompt(e); };
    const onInstalled = () => setHidden(true);
    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  if (hidden || (!prompt && !ios)) return null;
  const hide = () => {
    setHidden(true);
    try {
      localStorage.setItem(HIDE_KEY, '1');
    } catch {
      /* storage blocked */
    }
  };

  return (
    <div className="no-print panel flex gap-4">
      <LogoMark className="w-12 h-12 shrink-0" />
      <div className="min-w-0">
        <p className="font-bold">Keep Aretifi on your home screen</p>
        <p className="text-[15px] text-slate-600 mt-0.5">
          {ios && !prompt ? 'In Safari, tap the Share button, then “Add to Home Screen”.' : 'It opens like an app, and you can write estimates with no signal.'}
        </p>
        <div className="flex gap-4 mt-3">
          {prompt && <button onClick={async () => { prompt.prompt(); await prompt.userChoice; setPrompt(null); }} className="btn btn-primary">Add it</button>}
          <button onClick={hide} className="btn-text text-[15px]">No thanks</button>
        </div>
      </div>
    </div>
  );
}
