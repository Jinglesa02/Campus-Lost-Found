import { BrowseCatalog } from '@/components/features/browse-catalog';

export default function BrowseLostPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <BrowseCatalog
        initialType="lost"
        hideTypeTabs
        title="Lost Items"
        description="Browse belongings students have reported missing. Submit a found report if you recognize an item."
      />
    </div>
  );
}
