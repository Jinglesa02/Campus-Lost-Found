import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: "Departments",
  description: "Manage academic and operations departments.",
};

export default function RouteLayout({ children }: { children: ReactNode }) {
  return children;
}
