import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { DEV_PUBLIC_ITEMS } from '@/dev/seed-data';
import { isSupabaseConfigured } from '@/lib/demo-mode';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { SITE_CONFIG } from '@/lib/site-config';

interface PublicMetaItem {
  id: string;
  name: string;
  type: 'lost' | 'found';
  categoryName: string;
  locationName: string;
  description: string;
  imageUrl?: string;
}

async function fetchPublicItemForMetadata(id: string): Promise<PublicMetaItem | null> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return null;

    const { data } = await supabase
      .from('public_items_view')
      .select('id, name, type, category_name, location_name, description')
      .eq('id', id)
      .maybeSingle();

    if (!data) return null;

    const { data: firstImg } = await supabase
      .from('item_images')
      .select('storage_path')
      .eq('item_id', id)
      .order('sort_order')
      .limit(1)
      .maybeSingle();

    return {
      id: data.id,
      name: data.name,
      type: data.type as 'lost' | 'found',
      categoryName: data.category_name,
      locationName: data.location_name,
      description: data.description,
      imageUrl: firstImg?.storage_path ? undefined : undefined,
    };
  }

  const devItem = DEV_PUBLIC_ITEMS.find((i) => i.id === id);
  if (!devItem) return null;
  return {
    id: devItem.id,
    name: devItem.name,
    type: devItem.type,
    categoryName: devItem.categoryName,
    locationName: devItem.locationName,
    description: devItem.description,
    imageUrl: devItem.images[0]?.publicUrl,
  };
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const item = await fetchPublicItemForMetadata(id);

  if (!item) {
    return {
      title: 'Item Listing Not Found',
      description: 'This listing may have been withdrawn, expired, or removed.',
    };
  }

  const prefix = item.type === 'found' ? 'Found' : 'Lost';
  const title = `${prefix}: ${item.name}`;
  const description = `${item.categoryName} · ${item.locationName}. ${item.description}`.slice(
    0,
    180,
  );
  const imageObj = item.imageUrl
    ? [{ url: item.imageUrl, width: 1200, height: 630, alt: item.name }]
    : undefined;

  return {
    title,
    description,
    openGraph: {
      title: `${title} | ${SITE_CONFIG.name}`,
      description,
      type: 'article',
      ...(imageObj ? { images: imageObj } : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title: `${title} | ${SITE_CONFIG.name}`,
      description,
      ...(imageObj ? { images: [item.imageUrl!] } : {}),
    },
  };
}

export default function ItemDetailLayout({ children }: { children: ReactNode }) {
  return children;
}
