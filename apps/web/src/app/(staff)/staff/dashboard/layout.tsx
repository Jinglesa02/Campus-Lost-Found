import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: "Staff Dashboard",
  description: "Overview of pending claims, deposits, handovers, and moderation.",
};

export default function RouteLayout({ children }: { children: ReactNode }) {
  return children;
}
