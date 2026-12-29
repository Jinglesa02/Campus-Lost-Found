import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: "Notifications",
  description: "Review match alerts, claim updates, and expiry reminders.",
};

export default function RouteLayout({ children }: { children: ReactNode }) {
  return children;
}
