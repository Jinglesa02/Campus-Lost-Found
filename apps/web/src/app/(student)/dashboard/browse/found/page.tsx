import type { Metadata } from 'next';
import { BrowseCatalog } from '@/components/features/browse-catalog';

export const metadata: Metadata = {
  title: 'Found Items',
  description: 'Browse found items turned in across campus and claim yours securely.',
};

export default function PortalBrowseFoundPage() {
  return (
    <BrowseCatalog
      initialType="found"
      hideTypeTabs
      title="Found Items"
      description="Browse items turned in across campus. Click any listing to verify ownership securely."
      itemHrefPrefix="/dashboard/items"
      reportHrefPrefix="/report"
    />
  );
}
