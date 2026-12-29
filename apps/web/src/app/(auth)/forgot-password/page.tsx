'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2 } from 'lucide-react';
import { forgotPasswordSchema, type ForgotPasswordFormValues } from '@campus/validation';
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

export default function ForgotPasswordPage() {
  const [sent, setSent] = useState(false);
  const form = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  });

  if (sent) {
    return (
      <Card className="animate-fade-up">
        <CardContent className="flex flex-col items-center py-10 text-center space-y-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-success-surface text-success">
            <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="text-xl font-semibold text-text-main">Check your inbox</h1>
          <p className="text-sm text-text-muted">
            If an account exists for that email, we have sent instructions to reset your password.
          </p>
          <div className="flex gap-2.5">
            <Link href="/reset-password">
              <Button variant="primary">Preview Reset Screen</Button>
            </Link>
            <Link href="/login">
              <Button variant="outline">Back to Login</Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="animate-fade-up">
      <CardHeader>
        <CardTitle className="text-xl">Forgot your password?</CardTitle>
        <CardDescription>
          Enter your college email and we&apos;ll send you a secure reset link.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <form onSubmit={form.handleSubmit(() => setSent(true))} className="space-y-4" noValidate>
          <div>
            <Label htmlFor="fp-email" required>
              College Email
            </Label>
            <Input
              id="fp-email"
              type="email"
              placeholder="name@college.edu.in"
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
          <Button type="submit" variant="primary" size="lg" className="w-full">
            Send Reset Link
          </Button>
        </form>
        <p className="text-center text-sm text-text-muted">
          <Link href="/login" className="font-medium text-accent hover:underline">
            Back to login
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
