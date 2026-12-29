import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { AdminLayoutShell } from '@/components/layouts/admin-layout';
import { requirePageSession } from '@/lib/server/page-auth';

export const metadata: Metadata = {
  title: 'Admin Console | Campus Lost & Found',
  description: 'Institution-wide administration, roles, analytics, audit logs, and policy settings.',
};

export default async function AdminGroupLayout({ children }: { children: ReactNode }) {
  const session = await requirePageSession({
    allowedRoles: ['super_admin'],
    nextPath: '/admin/dashboard',
  });
  return <AdminLayoutShell session={session}>{children}</AdminLayoutShell>;
}
