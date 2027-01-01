'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { AlertCircle, CheckCircle2, Clock, MailCheck } from 'lucide-react';
import {
  Alert,
  Button,
  Card,
  CardContent,
  Input,
  Label,
  Spinner,
  useToast,
} from '@/components/ui';

type VerifyState =
  | 'loading'
  | 'verified'
  | 'already_verified'
  | 'expired'
  | 'invalid'
  | 'unconfigured';

function VerifyEmailInner() {
  const searchParams = useSearchParams();
  const { pushToast } = useToast();
  const token = searchParams.get('token');
  const statusParam = searchParams.get('status');

  const [state, setState] = useState<VerifyState>(() => {
    if (statusParam === 'verified') return 'verified';
    if (statusParam === 'already_verified') return 'already_verified';
    if (statusParam === 'expired') return 'expired';
    if (statusParam === 'unconfigured') return 'unconfigured';
    if (statusParam === 'invalid') return 'invalid';
    return token ? 'loading' : 'invalid';
  });
  const [resendEmail, setResendEmail] = useState('');
  const [resendMsg, setResendMsg] = useState<string | null>(null);
  const [resendErr, setResendErr] = useState<string | null>(null);
  const [resending, setResending] = useState(false);

  useEffect(() => {
    if (!token || statusParam) return;
    let active = true;

    fetch('/api/auth/verify-email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token }),
    })
      .then(async (res) => {
        const json = (await res.json().catch(() => null)) as {
          ok?: boolean;
          data?: { alreadyVerified?: boolean };
          error?: { code?: string };
        } | null;
        if (!active) return;
        if (res.ok && json?.ok) {
          setState(json.data?.alreadyVerified ? 'already_verified' : 'verified');
          return;
        }
        if (res.status === 410 || json?.error?.code === 'TOKEN_EXPIRED') {
          setState('expired');
        } else {
          setState('invalid');
        }
      })
      .catch(() => {
        if (active) setState('invalid');
      });

    return () => {
      active = false;
    };
  }, [token, statusParam]);

  const handleResend = async () => {
    setResendErr(null);
    setResendMsg(null);
    const clean = resendEmail.trim().toLowerCase();
    if (!clean || !clean.includes('@')) {
      setResendErr('Enter your registered college email address.');
      return;
    }
    setResending(true);
    try {
      const res = await fetch('/api/auth/resend-verification', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: clean }),
      });
      const json = (await res.json().catch(() => null)) as {
        ok?: boolean;
        data?: { alreadyVerified?: boolean; message?: string };
        error?: { message?: string };
      } | null;
      if (!res.ok || !json?.ok) {
        setResendErr(json?.error?.message ?? 'Could not send verification email.');
        return;
      }
      if (json.data?.alreadyVerified) {
        setState('already_verified');
        return;
      }
      setResendMsg(json.data?.message ?? 'Verification email requested.');
      pushToast({ title: 'Verification check complete', description: json.data?.message, tone: 'info' });
    } catch {
      setResendErr('Network error. Please try again.');
    } finally {
      setResending(false);
    }
  };

  return (
    <Card className="animate-fade-up rounded-2xl border-border/80 bg-surface/95 shadow-md backdrop-blur-md">
      <CardContent className="flex flex-col items-center py-10 text-center space-y-4">
        {state === 'loading' && (
          <>
            <Spinner size="lg" />
            <h1 className="text-xl font-semibold text-text-main">Verifying your email...</h1>
            <p className="text-sm text-text-muted">Please wait a moment while we confirm your link.</p>
          </>
        )}

        {(state === 'verified' || state === 'already_verified') && (
          <>
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-success-surface text-success">
              <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
            </div>
            <h1 className="text-xl font-semibold text-text-main">
              {state === 'already_verified' ? 'Email already verified' : 'Email verified'}
            </h1>
            <p className="text-sm text-text-muted max-w-xs">
              {state === 'already_verified'
                ? 'Your college email was already confirmed. You can sign in directly.'
                : 'Thanks for confirming your college email. Your account is now active.'}
            </p>
            <Link href="/login">
              <Button variant="primary" size="lg">
                Sign In to Your Account
              </Button>
            </Link>
          </>
        )}

        {(state === 'expired' || state === 'invalid' || state === 'unconfigured') && (
          <>
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-warning-surface text-warning">
              {state === 'expired' ? (
                <Clock className="h-6 w-6" aria-hidden="true" />
              ) : state === 'unconfigured' ? (
                <MailCheck className="h-6 w-6" aria-hidden="true" />
              ) : (
                <AlertCircle className="h-6 w-6 text-error" aria-hidden="true" />
              )}
            </div>
            <h1 className="text-xl font-semibold text-text-main">
              {state === 'expired'
                ? 'Verification link expired'
                : state === 'unconfigured'
                  ? 'Verification service not configured'
                  : 'Verification link invalid'}
            </h1>
            <p className="text-sm text-text-muted max-w-sm">
              {state === 'expired'
                ? 'For your security, verification links expire after 24 hours. Request a fresh link below.'
                : state === 'unconfigured'
                  ? 'Configure Supabase Auth or Resend credentials on this deployment to complete email confirmation.'
                  : 'This link is invalid or has already been used. Request a new verification email below.'}
            </p>

            <div className="w-full space-y-3 pt-2 text-left">
              {resendErr && <Alert tone="error">{resendErr}</Alert>}
              {resendMsg && <Alert tone="info">{resendMsg}</Alert>}
              <div>
                <Label htmlFor="resend-email" required>
                  College Email
                </Label>
                <Input
                  id="resend-email"
                  type="email"
                  value={resendEmail}
                  onChange={(e) => setResendEmail(e.target.value)}
                  placeholder="you@college.edu.in"
                  className="mt-1.5"
                />
              </div>
              <Button
                variant="primary"
                loading={resending}
                className="w-full"
                onClick={() => void handleResend()}
              >
                Resend Verification Email
              </Button>
            </div>

            <Link href="/login" className="text-xs font-medium text-accent hover:underline pt-1">
              Back to Sign In
            </Link>
          </>
        )}
      </CardContent>
    </Card>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<div className="h-72 rounded-2xl bg-surface/60 animate-pulse" />}>
      <VerifyEmailInner />
    </Suspense>
  );
}
