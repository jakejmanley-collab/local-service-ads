import type { Metadata } from 'next';
import AccountHome from '@/components/pro/AccountHome';

export const metadata: Metadata = { title: 'Your account', robots: { index: false, follow: false } };

export default function AccountPage({ searchParams }: { searchParams: { session?: string } }) {
  return <AccountHome session={typeof searchParams.session === 'string' ? searchParams.session : undefined} />;
}
