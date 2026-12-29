import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: "Report Found Item",
  description: "Log a found item and seal private verification details for staff.",
};

export default function RouteLayout({ children }: { children: ReactNode }) {
  return children;
}
