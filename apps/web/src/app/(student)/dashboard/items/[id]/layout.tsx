import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: 'Item Details',
  description: 'Review item details, match factors, and submit ownership verification claims.',
};

export default function RouteLayout({ children }: { children: ReactNode }) {
  return children;
}
