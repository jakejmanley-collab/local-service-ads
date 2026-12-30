import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import DocPreview from '@/components/docs/DocPreview';
import SharedDocActions from '@/components/docs/SharedDocActions';
import { loadRecord } from '@/lib/docStore';
import { DOC_LABEL, money, quoteExpired, totals } from '@/lib/docs';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  const rec = await loadRecord(params.id);
  if (!rec) return { title: 'Not found', robots: { index: false } };
  const label = DOC_LABEL[rec.doc.kind];
  return {
    title: `${label} #${rec.doc.number} from ${rec.doc.business.name}`,
    description: `${label} for ${money(totals(rec.doc).total)}`,
    robots: { index: false, follow: false },
  };
}

export default async function SharedDocPage({ params }: { params: { id: string } }) {
  const rec = await loadRecord(params.id);
  if (!rec) notFound();
  const { doc } = rec;
  const makes = doc.kind === 'receipt' || doc.kind === 'quote' ? doc.kind : 'estimate';

  return (
    <div className="bg-slate-100 min-h-screen py-8 px-4">
      <div className="max-w-3xl mx-auto space-y-4">
        <div className="print-area">
          <DocPreview doc={doc} showBranding={!rec.pro} />
        </div>
        <SharedDocActions
          id={rec.id}
          kind={doc.kind}
          status={rec.status}
          approvedBy={rec.approvedBy}
          approvedAt={rec.approvedAt}
          paymentLink={doc.paymentLink}
          businessName={doc.business.name}
          businessPhone={doc.business.phone}
          expiredOn={quoteExpired(doc) ? doc.dueDate : undefined}
        />
        {!rec.pro && <div className="no-print text-center text-sm text-slate-500 py-4">
          Run a trade business?{' '}
          <Link href={`/${makes}-maker`} className="font-bold text-blue-600 hover:underline">
            Make {makes}s like this free →
          </Link>
        </div>}
      </div>
    </div>
  );
}
