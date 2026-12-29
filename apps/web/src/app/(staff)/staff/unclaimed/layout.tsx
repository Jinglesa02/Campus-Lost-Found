import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: "Unclaimed Items",
  description: "Manage aging items, central storage transfers, and disposition.",
};

export default function RouteLayout({ children }: { children: ReactNode }) {
  return children;
}
