import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: "Verify Email",
  description: "Enter the 6-digit verification code sent to your college inbox.",
};

export default function RouteLayout({ children }: { children: ReactNode }) {
  return children;
}
