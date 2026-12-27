import type { ReactNode } from 'react';
import { AdminLayoutShell } from '@/components/layouts/admin-layout';

export default function AdminGroupLayout({ children }: { children: ReactNode }) {
  return <AdminLayoutShell>{children}</AdminLayoutShell>;
}
