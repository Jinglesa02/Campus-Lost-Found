import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: "Browse Items",
  description: "Search and filter active lost and found campus listings.",
};

export default function RouteLayout({ children }: { children: ReactNode }) {
  return children;
}
