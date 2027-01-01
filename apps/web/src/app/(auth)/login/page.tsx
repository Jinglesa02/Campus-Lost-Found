'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { loginSchema, type LoginFormValues } from '@campus/validation';
import { isDemoModeEnabled, isSupabaseConfigured, type DemoRole } from '@/lib/demo-mode';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';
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

export default function LoginPage() {
  const router = useRouter();
  const { setRole } = useDevStore();
  const { pushToast } = useToast();
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [unverifiedEmail, setUnverifiedEmail] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const demoEnabled = isDemoModeEnabled();
  const supabaseReady = isSupabaseConfigured();

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    mode: 'onChange',
    defaultValues: { email: '', password: '' },
  });

  const signInIsolatedPreview = async (role: DemoRole) => {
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
      setAuthError(json?.error?.message ?? 'Unable to sign in right now. Please try again.');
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
    pushToast({ title: 'Signed in successfully', tone: 'success' });
    router.push(safeTarget);
    router.refresh();
  };

  const onSubmit = async (values: LoginFormValues) => {
    setAuthError(null);
    setUnverifiedEmail(null);
    setSubmitting(true);

    try {
      const normalizedEmail = values.email.trim().toLowerCase();

      if (!supabaseReady) {
        if (demoEnabled) {
          const previewRole: DemoRole = normalizedEmail.includes('admin')
            ? 'super_admin'
            : normalizedEmail.includes('staff')
              ? 'staff'
              : 'student';
          await signInIsolatedPreview(previewRole);
          return;
        }
        setAuthError(
          'Live authentication is not configured for this environment yet. Contact your campus administrator.',
        );
        return;
      }

      const supabase = createSupabaseBrowserClient();
      const { error } = await supabase.auth.signInWithPassword({
        email: normalizedEmail,
        password: values.password,
      });

      if (error) {
        const msg = error.message.toLowerCase();
        if (msg.includes('email not confirmed') || msg.includes('not verified')) {
          setUnverifiedEmail(normalizedEmail);
          setAuthError(
            'Your email address has not been verified yet. Verify it using the link or code sent to your college inbox.',
          );
        } else {
          setAuthError('Invalid email or password. Double-check your credentials and try again.');
        }
        return;
      }

      const next =
        typeof window !== 'undefined'
          ? new URLSearchParams(window.location.search).get('next')
          : null;
      const safeTarget =
        next && next.startsWith('/') && !next.startsWith('//') ? next : '/dashboard';
      pushToast({ title: 'Signed in successfully', tone: 'success' });
      router.push(safeTarget);
      router.refresh();
    } catch {
      setAuthError('Unable to sign in right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card className="animate-fade-up rounded-2xl border-border/80 bg-surface/95 shadow-md backdrop-blur-md">
      <CardHeader className="space-y-1.5 pb-4">
        <CardTitle className="text-2xl font-bold tracking-tight">Welcome back</CardTitle>
        <CardDescription>Sign in with your verified college or university email.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        {authError && (
          <Alert tone="error" title="Could not sign in">
            <div className="space-y-2">
              <p>{authError}</p>
              {unverifiedEmail && (
                <Link
                  href={`/verify-otp?email=${encodeURIComponent(unverifiedEmail)}`}
                  className="inline-block font-semibold underline hover:opacity-80"
                >
                  Verify email or resend code →
                </Link>
              )}
            </div>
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
            <div className="relative mt-1.5">
              <Mail
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-text-secondary"
                aria-hidden="true"
              />
              <Input
                id="login-email"
                type="email"
                autoComplete="email"
                placeholder="name@college.edu.in"
                hasError={Boolean(form.formState.errors.email)}
                className="pl-10"
                {...form.register('email')}
              />
            </div>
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
              <Lock
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-text-secondary"
                aria-hidden="true"
              />
              <Input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="Enter your password"
                hasError={Boolean(form.formState.errors.password)}
                className="pl-10 pr-10"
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

          <Button
            type="submit"
            variant="primary"
            size="lg"
            loading={submitting}
            className="w-full"
          >
            Sign In
          </Button>
        </form>

        <p className="text-center text-sm text-text-muted">
          New to {SITE_CONFIG.name}?{' '}
          <Link href="/register" className="font-semibold text-accent hover:underline">
            Create an account
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
