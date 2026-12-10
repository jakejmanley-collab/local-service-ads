import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Voicemail Greeting Script for Contractors',
  description: 'Write a professional voicemail greeting for your trade business that gets callers to leave a message. Free script writer.',
  alternates: { canonical: '/tools/voicemail-script' },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
