import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { StaffLayoutShell } from '@/components/layouts/staff-layout';
import { requirePageSession } from '@/lib/server/page-auth';

export const metadata: Metadata = {
  title: 'Staff Operations | Campus Lost & Found',
  description: 'Verify claims, record physical deposits, manage handovers, and moderate reports.',
};

export default async function StaffGroupLayout({ children }: { children: ReactNode }) {
  const session = await requirePageSession({
    allowedRoles: ['staff', 'super_admin'],
    nextPath: '/staff/dashboard',
  });
  return <StaffLayoutShell session={session}>{children}</StaffLayoutShell>;
}
