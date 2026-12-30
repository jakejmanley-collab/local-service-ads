'use client';

import Script from 'next/script';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

export const GA_ID = process.env.NEXT_PUBLIC_GA_ID || 'G-QWCJC075R9';

// Shared estimate/invoice links (/d/<id>) hold customers' names and addresses,
// and anyone with the link can open them, so they are never sent to Analytics.
// Admin and account pages, and links from reminder emails, are skipped too.
function isPrivatePath(path: string | null) {
  return !path || ['/d/', '/admin', '/account', '/stop-reminders'].some((p) => path.startsWith(p));
}

export default function GoogleAnalytics() {
  const pathname = usePathname();
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    if (!isPrivatePath(pathname)) setEnabled(true);
  }, [pathname]);

  if (!enabled || !GA_ID) return null;

  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
      <Script id="ga4-init" strategy="afterInteractive">
        {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${GA_ID}');`}
      </Script>
    </>
  );
}
