import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: "Settings",
  description: "Manage notification preferences and account security.",
};

export default function RouteLayout({ children }: { children: ReactNode }) {
  return children;
}
