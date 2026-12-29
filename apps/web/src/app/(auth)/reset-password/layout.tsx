import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: "Reset Password",
  description: "Set a new password for your campus account.",
};

export default function RouteLayout({ children }: { children: ReactNode }) {
  return children;
}
