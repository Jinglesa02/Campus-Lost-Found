import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: "Moderation Queue",
  description: "Review suspicious or misleading listing reports.",
};

export default function RouteLayout({ children }: { children: ReactNode }) {
  return children;
}
