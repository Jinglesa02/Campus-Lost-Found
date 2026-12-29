import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: "Categories",
  description: "Manage item categories and mandatory deposit policies.",
};

export default function RouteLayout({ children }: { children: ReactNode }) {
  return children;
}
