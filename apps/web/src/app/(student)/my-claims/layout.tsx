import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: "My Claims",
  description: "Track ownership claim reviews and collection instructions.",
};

export default function RouteLayout({ children }: { children: ReactNode }) {
  return children;
}
