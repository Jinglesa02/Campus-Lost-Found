import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: 'Confirm Email',
  description: 'Verify your college email address to activate your Campus Lost & Found account.',
};

export default function RouteLayout({ children }: { children: ReactNode }) {
  return children;
}
