'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff, FlaskConical } from 'lucide-react';
import { loginSchema, type LoginFormValues } from '@campus/validation';
import { isDemoModeEnabled, isSupabaseConfigured, type DemoRole } from '@/lib/demo-mode';
import { SITE_CONFIG } from '@/lib/site-config';
import { useDevStore } from '@/dev/dev-store';
import {
  Alert,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  Label,
  useToast,
} from '@/components/ui';

const DEMO_ACCOUNTS: { role: DemoRole; label: string; email: string; desc: string }[] = [
  {
    role: 'student',
    label: 'Demo Student',
    email: 'ananya.rao@campus.edu',
    desc: 'Report items, browse matches, submit claims',
  },
  {
    role: 'staff',
    label: 'Demo Staff',
    email: 'kiran.nair@campus.edu',
    desc: 'Verify claims, inspect sealed details, handovers',
  },
  {
    role: 'super_admin',
    label: 'Demo Admin',
    email: 'dr.menon@campus.edu',
    desc: 'Users, roles, settings, analytics, audit logs',
  },
];

export default function LoginPage() {
  const router = useRouter();
  const { setRole } = useDevStore();
  const { pushToast } = useToast();
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [signingInRole, setSigningInRole] = useState<DemoRole | null>(null);

  const demoEnabled = isDemoModeEnabled();
  const supabaseReady = isSupabaseConfigured();

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    mode: 'onChange',
    defaultValues: { email: '', password: '' },
  });

  const signInDemo = async (role: DemoRole) => {
    setAuthError(null);
    setSigningInRole(role);
    try {
      const res = await fetch('/api/auth/demo-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role }),
      });
      const json = (await res.json().catch(() => null)) as {
        ok?: boolean;
        data?: { redirectTo?: string };
        error?: { message?: string };
      } | null;
      if (!res.ok || !json?.ok) {
        setAuthError(json?.error?.message ?? 'Could not start demo session.');
        return;
      }
      setRole(role);
      const next =
        typeof window !== 'undefined'
          ? new URLSearchParams(window.location.search).get('next')
          : null;
      const safeTarget =
        next && next.startsWith('/') && !next.startsWith('//')
          ? next
          : (json.data?.redirectTo ?? '/dashboard');
      pushToast({ title: `Signed in as ${role.replace('_', ' ')} (demo mode)`, tone: 'success' });
      router.push(safeTarget);
      router.refresh();
    } catch {
      setAuthError('Network error starting demo session.');
    } finally {
      setSigningInRole(null);
    }
  };

  const onSubmit = (values: LoginFormValues) => {
    setAuthError(null);
    const email = values.email.toLowerCase();

    if (email.includes('unverified')) {
      setAuthError(
        'Your email address has not been verified yet. Please enter the 6-digit OTP sent to your campus inbox.',
      );
      return;
    }
    if (email.includes('unauthorized')) {
      setAuthError('Access denied. Your account does not have permission to access this portal.');
      return;
    }
    if (email.includes('wrong')) {
      setAuthError('Invalid email or password. Double-check your credentials and try again.');
      return;
    }

    if (!supabaseReady) {
      if (demoEnabled) {
        void signInDemo('student');
        return;
      }
      setAuthError(
        'Live authentication is not configured for this environment yet. Contact your campus administrator.',
      );
      return;
    }

    setAuthError('Live email/password login requires Supabase Auth configuration.');
  };

  return (
    <Card className="animate-fade-up">
      <CardHeader>
        <CardTitle className="text-xl">Welcome back</CardTitle>
        <CardDescription>Sign in with your verified college email address.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        {authError && (
          <Alert tone="error" title="Could not sign in">
            {authError}
          </Alert>
        )}

        {!supabaseReady && !demoEnabled && (
          <Alert tone="warning" title="Authentication unavailable">
            Protected portals require Supabase authentication to be configured for this deployment.
          </Alert>
        )}

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div>
            <Label htmlFor="login-email" required>
              College Email
            </Label>
            <Input
              id="login-email"
              type="email"
              autoComplete="email"
              placeholder="name@campus.edu"
              hasError={Boolean(form.formState.errors.email)}
              className="mt-1.5"
              {...form.register('email')}
            />
            {form.formState.errors.email && (
              <p role="alert" className="mt-1 text-xs text-error-text">
                {form.formState.errors.email.message}
              </p>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between">
              <Label htmlFor="login-password" required>
                Password
              </Label>
              <Link
                href="/forgot-password"
                className="text-xs font-medium text-accent hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative mt-1.5">
              <Input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="Enter your password"
                hasError={Boolean(form.formState.errors.password)}
                className="pr-10"
                {...form.register('password')}
              />
              <button
                type="button"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword((p) => !p)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-secondary hover:text-text-main cursor-pointer"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {form.formState.errors.password && (
              <p role="alert" className="mt-1 text-xs text-error-text">
                {form.formState.errors.password.message}
              </p>
            )}
          </div>

          <Button type="submit" variant="primary" size="lg" className="w-full">
            Sign In
          </Button>
        </form>

        {demoEnabled && (
          <div className="space-y-2.5 rounded-[var(--radius-md)] border border-warning/40 bg-warning-surface/60 p-3.5">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-warning-text">
              <FlaskConical className="h-3.5 w-3.5 text-warning" aria-hidden="true" />
              Demo Mode Logins (isolated demo data)
            </div>
            <div className="space-y-2">
              {DEMO_ACCOUNTS.map((acct) => (
                <button
                  key={acct.role}
                  type="button"
                  disabled={signingInRole !== null}
                  onClick={() => void signInDemo(acct.role)}
                  className="flex w-full items-center justify-between rounded-[var(--radius-sm)] border border-border bg-surface px-3 py-2 text-left text-xs transition-colors hover:border-accent hover:bg-accent-soft/40 cursor-pointer disabled:opacity-60"
                >
                  <div>
                    <p className="font-semibold text-text-main">{acct.label}</p>
                    <p className="text-[11px] text-text-muted">{acct.email}</p>
                  </div>
                  <span className="text-[11px] font-medium text-accent">
                    {signingInRole === acct.role ? 'Signing in...' : 'Use →'}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        <p className="text-center text-sm text-text-muted">
          New to {SITE_CONFIG.name}?{' '}
          <Link href="/register" className="font-medium text-accent hover:underline">
            Create an account
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
