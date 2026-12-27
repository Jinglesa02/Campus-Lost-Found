import type { ReactNode } from 'react';
import { StudentLayoutShell } from '@/components/layouts/student-layout';

export default function StudentGroupLayout({ children }: { children: ReactNode }) {
  return <StudentLayoutShell>{children}</StudentLayoutShell>;
}
