import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: "Handovers",
  description: "Verify campus ID and record completed item handovers.",
};

export default function RouteLayout({ children }: { children: ReactNode }) {
  return children;
}
