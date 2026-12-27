import { BrowseCatalog } from '@/components/features/browse-catalog';

export default function BrowseFoundPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <BrowseCatalog
        initialType="found"
        hideTypeTabs
        title="Found Items"
        description="Browse items turned in across campus. Click any listing to verify ownership securely."
      />
    </div>
  );
}
