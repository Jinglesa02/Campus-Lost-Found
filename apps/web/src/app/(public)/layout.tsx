import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { PublicLayoutShell } from '@/components/layouts/public-layout';
import { SITE_CONFIG } from '@/lib/site-config';

export const metadata: Metadata = {
  title: {
    default: 'Report, Match & Recover Belongings',
    template: `%s | ${SITE_CONFIG.name}`,
  },
  description: SITE_CONFIG.description,
};

export default function PublicGroupLayout({ children }: { children: ReactNode }) {
  return <PublicLayoutShell>{children}</PublicLayoutShell>;
}
