import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { StudentLayoutShell } from '@/components/layouts/student-layout';
import { requirePageSession } from '@/lib/server/page-auth';

export const metadata: Metadata = {
  title: 'Student Portal | Campus Lost & Found',
  description: 'Report lost or found items, review matches, and track ownership claims.',
};

export default async function StudentGroupLayout({ children }: { children: ReactNode }) {
  const session = await requirePageSession({ nextPath: '/dashboard' });
  return <StudentLayoutShell session={session}>{children}</StudentLayoutShell>;
}
