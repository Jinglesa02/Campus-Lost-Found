import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: "Forgot Password",
  description: "Request a password reset link for your campus account.",
};

export default function RouteLayout({ children }: { children: ReactNode }) {
  return children;
}
