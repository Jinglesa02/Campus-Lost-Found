import { ItemReportForm } from '@/components/features/item-report-form';

export default function ReportLostPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-text-main">Report a Lost Item</h1>
        <p className="mt-1 text-sm text-text-muted">
          Tell us what went missing and where you last saw it so we can scan for matching found
          reports automatically.
        </p>
      </div>
      <ItemReportForm mode="lost" />
    </div>
  );
}
