import type { Metadata } from 'next';
import '@fontsource-variable/plus-jakarta-sans';
import { AppProviders } from '@/lib/providers';
import './globals.css';

export const metadata: Metadata = {
  title: 'Campus Lost & Found',
  description:
    'A smarter way to report, discover and recover lost belongings. Connect with your campus community and reunite with what matters.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
