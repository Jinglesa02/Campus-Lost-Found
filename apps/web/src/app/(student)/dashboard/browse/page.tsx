import type { Metadata } from 'next';
import { BrowseCatalog } from '@/components/features/browse-catalog';

export const metadata: Metadata = {
  title: 'Browse Items',
  description: 'Search and filter campus lost and found items inside your student portal.',
};

export default function PortalBrowseAllPage() {
  return (
    <BrowseCatalog
      initialType="all"
      itemHrefPrefix="/dashboard/items"
      reportHrefPrefix="/report"
    />
  );
}
