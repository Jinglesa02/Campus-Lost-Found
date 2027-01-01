'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff, Mail, User } from 'lucide-react';
import { createRegisterSchema, type RegisterFormValues } from '@campus/validation';
import { useDevStore } from '@/dev/dev-store';
import {
  Alert,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Checkbox,
  Input,
  Label,
  ProgressBar,
  Select,
  useToast,
} from '@/components/ui';

function getPasswordStrength(password: string): {
  score: number;
  label: string;
  tone: 'error' | 'warning' | 'success';
} {
  let score = 0;
  if (password.length >= 8) score += 30;
  if (/[A-Z]/.test(password)) score += 25;
  if (/[0-9]/.test(password)) score += 25;
  if (/[^A-Za-z0-9]/.test(password)) score += 20;
  if (score >= 80) return { score, label: 'Strong', tone: 'success' };
  if (score >= 50) return { score, label: 'Good', tone: 'warning' };
  return { score: Math.max(10, score), label: 'Weak', tone: 'error' };
}

export default function RegisterPage() {
  const router = useRouter();
  const { departments, settings } = useDevStore();
  const { pushToast } = useToast();
  const [showPassword, setShowPassword] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const schema = useMemo(
    () => createRegisterSchema(settings.allowedEmailDomains),
    [settings.allowedEmailDomains],
  );

  const form = useForm<RegisterFormValues>({
    resolver: zodResolver(schema),
    mode: 'onChange',
    defaultValues: {
      fullName: '',
      email: '',
      studentId: '',
      departmentId: '',
      password: '',
      confirmPassword: '',
      acceptTerms: false,
    },
  });

  const watchedPassword = form.watch('password') ?? '';
  const strength = getPasswordStrength(watchedPassword);
  const errors = form.formState.errors;

  const onSubmit = async (values: RegisterFormValues) => {
    setSubmitError(null);
    setSubmitting(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });
      const json = (await res.json().catch(() => null)) as {
        ok?: boolean;
        data?: {
          email?: string;
          alreadyVerified?: boolean;
          emailSent?: boolean;
          emailStatus?: string;
          message?: string;
        };
        error?: { code?: string; message?: string };
      } | null;

      if (!res.ok || !json?.ok) {
        setSubmitError(json?.error?.message ?? 'Could not complete registration. Please try again.');
        return;
      }

      if (json.data?.alreadyVerified) {
        pushToast({
          title: 'Account already verified',
          description: 'Please sign in with your college email.',
          tone: 'info',
        });
        router.push('/login');
        return;
      }

      const targetEmail = encodeURIComponent(json.data?.email ?? values.email.trim().toLowerCase());
      const status = encodeURIComponent(json.data?.emailStatus ?? 'sent');
      pushToast({
        title: json.data?.emailSent ? 'Verification email sent' : 'Registration received',
        description: json.data?.message,
        tone: json.data?.emailSent ? 'success' : 'info',
      });
      router.push(`/verify-otp?email=${targetEmail}&status=${status}`);
    } catch {
      setSubmitError('Network error during registration. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card className="animate-fade-up rounded-2xl border-border/80 bg-surface/95 shadow-md backdrop-blur-md">
      <CardHeader className="space-y-1.5">
        <CardTitle className="text-2xl font-bold tracking-tight">Create your account</CardTitle>
        <CardDescription>
          Register with your college or university email ({settings.allowedEmailDomains.join(', ')})
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {submitError && (
          <Alert tone="error" title="Registration could not be completed">
            {submitError}
          </Alert>
        )}

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div>
            <Label htmlFor="reg-name" required>
              Full Name
            </Label>
            <div className="relative mt-1.5">
              <User
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-text-secondary"
                aria-hidden="true"
              />
              <Input
                id="reg-name"
                placeholder="Enter your full name"
                hasError={Boolean(errors.fullName)}
                className="pl-10"
                {...form.register('fullName')}
              />
            </div>
            {errors.fullName && (
              <p role="alert" className="mt-1 text-xs text-error-text">
                {errors.fullName.message}
              </p>
            )}
          </div>

          <div>
            <Label htmlFor="reg-email" required>
              College Email
            </Label>
            <div className="relative mt-1.5">
              <Mail
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-text-secondary"
                aria-hidden="true"
              />
              <Input
                id="reg-email"
                type="email"
                placeholder="you@college.edu.in"
                hasError={Boolean(errors.email)}
                className="pl-10"
                {...form.register('email')}
              />
            </div>
            {errors.email && (
              <p role="alert" className="mt-1 text-xs text-error-text">
                {errors.email.message}
              </p>
            )}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="reg-id" required>
                Student ID
              </Label>
              <Input
                id="reg-id"
                placeholder="Your institutional ID"
                hasError={Boolean(errors.studentId)}
                className="mt-1.5"
                {...form.register('studentId')}
              />
              {errors.studentId && (
                <p role="alert" className="mt-1 text-xs text-error-text">
                  {errors.studentId.message}
                </p>
              )}
            </div>
            <div>
              <Label htmlFor="reg-dept" required>
                Department
              </Label>
              <Select
                id="reg-dept"
                hasError={Boolean(errors.departmentId)}
                className="mt-1.5"
                {...form.register('departmentId')}
              >
                <option value="">Select</option>
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.code} — {d.name}
                  </option>
                ))}
              </Select>
              {errors.departmentId && (
                <p role="alert" className="mt-1 text-xs text-error-text">
                  {errors.departmentId.message}
                </p>
              )}
            </div>
          </div>

          <div>
            <Label htmlFor="reg-password" required>
              Password
            </Label>
            <div className="relative mt-1.5">
              <Input
                id="reg-password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Min 8 chars, uppercase & number"
                hasError={Boolean(errors.password)}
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
            {watchedPassword.length > 0 && (
              <div className="mt-2 space-y-1">
                <ProgressBar
                  value={strength.score}
                  tone={strength.tone}
                  label="Password strength"
                />
                <p className="text-xs text-text-muted">Strength: {strength.label}</p>
              </div>
            )}
            {errors.password && (
              <p role="alert" className="mt-1 text-xs text-error-text">
                {errors.password.message}
              </p>
            )}
          </div>

          <div>
            <Label htmlFor="reg-confirm" required>
              Confirm Password
            </Label>
            <Input
              id="reg-confirm"
              type={showPassword ? 'text' : 'password'}
              hasError={Boolean(errors.confirmPassword)}
              className="mt-1.5"
              {...form.register('confirmPassword')}
            />
            {errors.confirmPassword && (
              <p role="alert" className="mt-1 text-xs text-error-text">
                {errors.confirmPassword.message}
              </p>
            )}
          </div>

          <Checkbox
            id="reg-terms"
            label="I agree to follow campus Lost & Found guidelines and provide truthful reports."
            {...form.register('acceptTerms')}
          />
          {errors.acceptTerms && (
            <p role="alert" className="text-xs text-error-text">
              {errors.acceptTerms.message}
            </p>
          )}

          <Button type="submit" variant="primary" size="lg" loading={submitting} className="w-full">
            Create Account &amp; Verify Email
          </Button>
        </form>

        <p className="text-center text-sm text-text-muted">
          Already have an account?{' '}
          <Link href="/login" className="font-semibold text-accent hover:underline">
            Sign in
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
