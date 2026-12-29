import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: "My Reports",
  description: "Manage your submitted lost and found reports.",
};

export default function RouteLayout({ children }: { children: ReactNode }) {
  return children;
}
