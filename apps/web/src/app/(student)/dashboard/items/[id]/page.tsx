'use client';

import { use } from 'react';
import { ItemDetailView } from '@/components/features/item-detail-view';

export default function PortalItemDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return <ItemDetailView id={id} browseBasePath="/dashboard/browse" />;
}
