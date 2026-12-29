import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: "Report Lost Item",
  description: "Submit a lost belonging report with location, date, and optional photo.",
};

export default function RouteLayout({ children }: { children: ReactNode }) {
  return children;
}
