import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: "Sign In",
  description: "Sign in with your college email to manage reports and claims.",
};

export default function RouteLayout({ children }: { children: ReactNode }) {
  return children;
}
