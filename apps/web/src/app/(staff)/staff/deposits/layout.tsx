import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: "Physical Deposits",
  description: "Track physical desk deposits and storage locations.",
};

export default function RouteLayout({ children }: { children: ReactNode }) {
  return children;
}
