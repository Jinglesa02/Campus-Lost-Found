import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: "Lost Items",
  description: "Browse active lost item reports submitted across campus.",
};

export default function RouteLayout({ children }: { children: ReactNode }) {
  return children;
}
