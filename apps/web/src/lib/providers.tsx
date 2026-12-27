'use client';

import { useState, type ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ToastProvider } from '@/components/ui/toast';
import { ThemeProvider } from '@/lib/theme-provider';
import { DevStoreProvider } from '@/dev/dev-store';
import { DevRoleSwitcher } from '@/dev/dev-role-switcher';

export function AppProviders({ children }: { children: ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30 * 1000,
            retry: 1,
            refetchOnWindowFocus: false,
          },
        },
      }),
  );

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <DevStoreProvider>
          <ToastProvider>
            {children}
            <DevRoleSwitcher />
          </ToastProvider>
        </DevStoreProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
