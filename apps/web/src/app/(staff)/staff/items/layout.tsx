import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: "Staff Inventory",
  description: "Review and manage reported lost and found items.",
};

export default function RouteLayout({ children }: { children: ReactNode }) {
  return children;
}
