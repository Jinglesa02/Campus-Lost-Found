import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: "Create Account",
  description: "Register with your verified college email address.",
};

export default function RouteLayout({ children }: { children: ReactNode }) {
  return children;
}
