'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2 } from 'lucide-react';
import { resetPasswordSchema, type ResetPasswordFormValues } from '@campus/validation';
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  Label,
} from '@/components/ui';

export default function ResetPasswordPage() {
  const [done, setDone] = useState(false);
  const form = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: '', confirmPassword: '' },
  });

  if (done) {
    return (
      <Card className="animate-fade-up">
        <CardContent className="flex flex-col items-center py-10 text-center space-y-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-success-surface text-success">
            <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="text-xl font-semibold text-text-main">Password updated</h1>
          <p className="text-sm text-text-muted">
            Your password has been reset. You can now sign in with your new credentials.
          </p>
          <Link href="/login">
            <Button variant="primary" size="lg">
              Sign In
            </Button>
          </Link>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="animate-fade-up">
      <CardHeader>
        <CardTitle className="text-xl">Set a new password</CardTitle>
        <CardDescription>
          Choose at least 8 characters with an uppercase letter and number.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={form.handleSubmit(() => setDone(true))} className="space-y-4" noValidate>
          <div>
            <Label htmlFor="rp-pass" required>
              New Password
            </Label>
            <Input
              id="rp-pass"
              type="password"
              hasError={Boolean(form.formState.errors.password)}
              className="mt-1.5"
              {...form.register('password')}
            />
            {form.formState.errors.password && (
              <p role="alert" className="mt-1 text-xs text-error-text">
                {form.formState.errors.password.message}
              </p>
            )}
          </div>
          <div>
            <Label htmlFor="rp-confirm" required>
              Confirm New Password
            </Label>
            <Input
              id="rp-confirm"
              type="password"
              hasError={Boolean(form.formState.errors.confirmPassword)}
              className="mt-1.5"
              {...form.register('confirmPassword')}
            />
            {form.formState.errors.confirmPassword && (
              <p role="alert" className="mt-1 text-xs text-error-text">
                {form.formState.errors.confirmPassword.message}
              </p>
            )}
          </div>
          <Button type="submit" variant="primary" size="lg" className="w-full">
            Reset Password
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
