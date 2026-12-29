import { ImageResponse } from 'next/og';
import { DEV_PUBLIC_ITEMS } from '@/dev/seed-data';
import { SITE_CONFIG } from '@/lib/site-config';

export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

export default async function ItemOpenGraphImage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const item = DEV_PUBLIC_ITEMS.find((i) => i.id === id);
  const typeLabel = item?.type === 'found' ? 'FOUND ITEM' : 'LOST ITEM';
  const title = item?.name ?? `Item ${id}`;
  const subtitle = item
    ? `${item.categoryName} · ${item.locationName} · ${item.incidentDate}`
    : SITE_CONFIG.name;

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '64px',
          background: 'linear-gradient(135deg, #243B53 0%, #334E68 55%, #3C9D9B 100%)',
          color: '#FFFFFF',
          fontFamily: 'sans-serif',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <span style={{ fontSize: 28, fontWeight: 700, opacity: 0.92 }}>{SITE_CONFIG.name}</span>
          <span
            style={{
              fontSize: 20,
              fontWeight: 700,
              padding: '8px 20px',
              borderRadius: 999,
              backgroundColor: 'rgba(255,255,255,0.18)',
            }}
          >
            {typeLabel}
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <div style={{ fontSize: 64, fontWeight: 800, lineHeight: 1.1 }}>{title}</div>
          <div style={{ fontSize: 28, opacity: 0.85 }}>{subtitle}</div>
        </div>

        <div style={{ display: 'flex', fontSize: 22, opacity: 0.72 }}>
          {`Private verification details are never displayed publicly · ${id}`}
        </div>
      </div>
    ),
    size,
  );
}
