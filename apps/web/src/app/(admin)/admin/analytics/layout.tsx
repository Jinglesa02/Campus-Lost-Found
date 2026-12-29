import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: "Analytics",
  description: "Reporting volume, category breakdown, and claim metrics.",
};

export default function RouteLayout({ children }: { children: ReactNode }) {
  return children;
}
