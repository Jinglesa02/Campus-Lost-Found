import type { ReactNode } from 'react';
import { PublicLayoutShell } from '@/components/layouts/public-layout';

export default function PublicGroupLayout({ children }: { children: ReactNode }) {
  return <PublicLayoutShell>{children}</PublicLayoutShell>;
}
