import type { Metadata } from 'next';
import StopReminders from '@/components/pro/StopReminders';

export const metadata: Metadata = { title: 'Stop invoice reminders', robots: { index: false, follow: false }, referrer: 'no-referrer' };

export default function StopRemindersPage({ searchParams }: { searchParams: { id?: string; t?: string } }) {
  return (
    <div className="px-5 py-16">
      <StopReminders id={String(searchParams.id || '')} token={String(searchParams.t || '')} />
    </div>
  );
}
