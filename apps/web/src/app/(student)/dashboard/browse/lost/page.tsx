import type { Metadata } from 'next';
import { BrowseCatalog } from '@/components/features/browse-catalog';

export const metadata: Metadata = {
  title: 'Lost Items',
  description: 'Browse active lost item reports submitted across campus.',
};

export default function PortalBrowseLostPage() {
  return (
    <BrowseCatalog
      initialType="lost"
      hideTypeTabs
      title="Lost Items"
      description="Browse belongings students have reported missing. Submit a found report if you recognize an item."
      itemHrefPrefix="/dashboard/items"
      reportHrefPrefix="/report"
    />
  );
}
