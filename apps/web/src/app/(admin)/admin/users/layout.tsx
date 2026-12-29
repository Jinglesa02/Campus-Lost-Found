import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: "Manage Users",
  description: "Search campus accounts and manage user roles.",
};

export default function RouteLayout({ children }: { children: ReactNode }) {
  return children;
}
