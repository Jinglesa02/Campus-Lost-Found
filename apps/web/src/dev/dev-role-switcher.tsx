'use client';

/**
 * DEVELOPMENT-ONLY ROLE SWITCHER (Phase 2).
 * Easy to delete in one step during Phase 3 alongside `src/dev/seed-data.ts`.
 * Automatically renders nothing in production builds.
 */

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { FlaskConical, ChevronDown, ChevronUp } from 'lucide-react';
import type { UserRole } from '@campus/types';
import { useDevStore } from './dev-store';
import { cn } from '@/lib/cn';

const ROLE_OPTIONS: { role: UserRole; label: string; route: string }[] = [
  { role: 'student', label: 'Student', route: '/dashboard' },
  { role: 'staff', label: 'Staff', route: '/staff/dashboard' },
  { role: 'super_admin', label: 'Admin', route: '/admin/dashboard' },
];

export function DevRoleSwitcher() {
  const [expanded, setExpanded] = useState(false);
  const { role, setRole } = useDevStore();
  const router = useRouter();

  if (process.env.NODE_ENV === 'production') {
    return null;
  }

  return (
    <div className="fixed bottom-20 left-3 z-40 lg:bottom-4 lg:left-4">
      <div className="rounded-[var(--radius-md)] border border-warning/50 bg-surface shadow-md">
        <button
          type="button"
          onClick={() => setExpanded((p) => !p)}
          className="flex w-full items-center gap-2 px-3 py-1.5 text-xs font-semibold text-warning-text cursor-pointer"
          aria-expanded={expanded}
          aria-label="Toggle development role switcher"
        >
          <FlaskConical className="h-3.5 w-3.5 text-warning" aria-hidden="true" />
          <span>DEV: {ROLE_OPTIONS.find((r) => r.role === role)?.label}</span>
          {expanded ? (
            <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
          )}
        </button>

        {expanded && (
          <div className="border-t border-border p-2 space-y-1">
            <p className="px-1.5 pb-1 text-[11px] text-text-muted">
              Dev-only switcher (removed in Phase 3)
            </p>
            <div className="flex gap-1">
              {ROLE_OPTIONS.map((opt) => (
                <button
                  key={opt.role}
                  type="button"
                  onClick={() => {
                    setRole(opt.role);
                    setExpanded(false);
                    void fetch('/api/auth/demo-session', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ role: opt.role }),
                    }).finally(() => {
                      router.push(opt.route);
                      router.refresh();
                    });
                  }}
                  className={cn(
                    'rounded-[var(--radius-sm)] px-2.5 py-1 text-xs font-medium cursor-pointer transition-colors',
                    role === opt.role
                      ? 'bg-primary text-white'
                      : 'bg-surface-subtle text-text-main hover:bg-border',
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => {
                setExpanded(false);
                router.push('/');
              }}
              className="w-full rounded-[var(--radius-sm)] px-2.5 py-1 text-left text-xs text-text-muted hover:bg-surface-subtle hover:text-text-main cursor-pointer"
            >
              Go to Public Landing (/)
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
