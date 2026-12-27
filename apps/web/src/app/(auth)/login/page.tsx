'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff } from 'lucide-react';
import { loginSchema, type LoginFormValues } from '@campus/validation';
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
  const { pushToast } = useToast();
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    mode: 'onChange',
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = (values: LoginFormValues) => {
    setAuthError(null);
    const email = values.email.toLowerCase();

    // Simulated distinct auth error states for Phase 2 UI verification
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

    pushToast({ title: 'Signed in (dev preview)', tone: 'success' });
    router.push('/dashboard');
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

        <p className="text-center text-sm text-text-muted">
          New to Campus Found?{' '}
          <Link href="/register" className="font-medium text-accent hover:underline">
            Create an account
          </Link>
        </p>

        <p className="rounded-[var(--radius-sm)] bg-surface-subtle p-2.5 text-[11px] text-text-muted">
          Dev tip: use <code>unverified@campus.edu</code>, <code>wrong@campus.edu</code>, or{' '}
          <code>unauthorized@campus.edu</code> to preview distinct auth error states.
        </p>
      </CardContent>
    </Card>
  );
}
