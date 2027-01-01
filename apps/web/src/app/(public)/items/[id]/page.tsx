'use client';

import { use } from 'react';
import { ItemDetailView } from '@/components/features/item-detail-view';

export default function ItemDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <ItemDetailView id={id} browseBasePath="/browse" />
    </div>
  );
}
