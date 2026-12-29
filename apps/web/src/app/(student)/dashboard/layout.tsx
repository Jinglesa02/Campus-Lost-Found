import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: "Student Dashboard",
  description: "Track active reports, potential matches, and pending claims.",
};

export default function RouteLayout({ children }: { children: ReactNode }) {
  return children;
}
