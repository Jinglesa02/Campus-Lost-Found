import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: "Profile",
  description: "Update your campus profile, student ID, and department.",
};

export default function RouteLayout({ children }: { children: ReactNode }) {
  return children;
}
