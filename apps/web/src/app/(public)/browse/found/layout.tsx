import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: "Found Items",
  description: "Browse found items handed in across campus and claim yours securely.",
};

export default function RouteLayout({ children }: { children: ReactNode }) {
  return children;
}
