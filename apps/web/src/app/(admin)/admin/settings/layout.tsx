import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: "Platform Settings",
  description: "Configure email domains, retention windows, and matching weights.",
};

export default function RouteLayout({ children }: { children: ReactNode }) {
  return children;
}
