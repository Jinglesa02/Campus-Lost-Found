import { BrowseCatalog } from '@/components/features/browse-catalog';

export default function BrowseAllPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <BrowseCatalog initialType="all" />
    </div>
  );
}
