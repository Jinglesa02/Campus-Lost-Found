import { ItemReportForm } from '@/components/features/item-report-form';

export default function ReportFoundPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-text-main">
          Report a Found Item
        </h1>
        <p className="mt-1 text-sm text-text-muted">
          Thank you for helping a fellow student. Keep unique identifying marks inside the private
          section so staff can verify the real owner.
        </p>
      </div>
      <ItemReportForm mode="found" />
    </div>
  );
}
