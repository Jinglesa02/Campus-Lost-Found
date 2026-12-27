import type { ReactNode } from 'react';
import { StaffLayoutShell } from '@/components/layouts/staff-layout';

export default function StaffGroupLayout({ children }: { children: ReactNode }) {
  return <StaffLayoutShell>{children}</StaffLayoutShell>;
}
