import type { Metadata } from 'next';
import '@fontsource-variable/plus-jakarta-sans';
import { AppProviders } from '@/lib/providers';
import './globals.css';

export const metadata: Metadata = {
  title: 'Campus Lost & Found',
  description:
    'A smarter way to report, discover and recover lost belongings. Connect with your campus community and reunite with what matters.',
};

const THEME_INIT_SCRIPT = `(function(){try{var k='campus-lf-theme';var s=localStorage.getItem(k)||'system';var d=s==='system'?window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light':s;document.documentElement.setAttribute('data-theme',d);}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="font-sans antialiased">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
