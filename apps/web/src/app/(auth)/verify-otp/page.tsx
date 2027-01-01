'use client';

import {
  Suspense,
  useEffect,
  useRef,
  useState,
  type ClipboardEvent,
  type KeyboardEvent,
} from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { CheckCircle2, MailCheck } from 'lucide-react';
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

function VerifyOtpInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { pushToast } = useToast();

  const initialEmail = searchParams.get('email') ?? '';
  const initialStatus = searchParams.get('status') ?? '';

  const [email, setEmail] = useState(initialEmail);
  const [digits, setDigits] = useState(['', '', '', '', '', '']);
  const [error, setError] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(
    initialStatus === 'provider_not_configured'
      ? 'Email delivery is not configured on this server yet (set RESEND_API_KEY and EMAIL_FROM_ADDRESS, or configure Supabase Auth). No email was dispatched.'
      : initialStatus === 'send_failed'
        ? 'We could not deliver the verification email right now. Please try resending below.'
        : initialStatus === 'supabase_confirmation'
          ? 'Check your registered college inbox for the verification link to activate your account.'
          : null,
  );
  const [verified, setVerified] = useState(false);
  const [alreadyVerified, setAlreadyVerified] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [countdown, setCountdown] = useState(initialStatus === 'sent' ? 45 : 0);
  const refs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (countdown <= 0) return;
    const t = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [countdown]);

  const handleChange = (idx: number, val: string) => {
    const clean = val.replace(/\D/g, '').slice(-1);
    const next = [...digits];
    next[idx] = clean;
    setDigits(next);
    setError(null);
    if (clean && idx < 5) {
      refs.current[idx + 1]?.focus();
    }
  };

  const handleKeyDown = (idx: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[idx] && idx > 0) {
      refs.current[idx - 1]?.focus();
    }
  };

  const handlePaste = (e: ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!pasted) return;
    const next = ['', '', '', '', '', ''];
    for (let i = 0; i < pasted.length; i++) {
      next[i] = pasted[i] ?? '';
    }
    setDigits(next);
    refs.current[Math.min(pasted.length, 5)]?.focus();
  };

  const handleVerify = async () => {
    const cleanEmail = email.trim().toLowerCase();
    const code = digits.join('');
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setError('Enter the college email address you registered with.');
      return;
    }
    if (code.length < 6) {
      setError('Enter all 6 digits from your verification email.');
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch('/api/auth/verify-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleanEmail, code }),
      });
      const json = (await res.json().catch(() => null)) as {
        ok?: boolean;
        data?: { verified?: boolean; alreadyVerified?: boolean; message?: string };
        error?: { message?: string };
      } | null;

      if (!res.ok || !json?.ok) {
        setError(json?.error?.message ?? 'Invalid or expired verification code.');
        return;
      }

      setAlreadyVerified(Boolean(json.data?.alreadyVerified));
      setVerified(true);
      pushToast({
        title: json.data?.alreadyVerified ? 'Already verified' : 'Email verified successfully',
        tone: 'success',
      });
    } catch {
      setError('Network error while verifying code. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async () => {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setError('Enter your registered email address to resend the verification email.');
      return;
    }
    setError(null);
    setInfoMessage(null);
    setResending(true);
    try {
      const res = await fetch('/api/auth/resend-verification', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleanEmail }),
      });
      const json = (await res.json().catch(() => null)) as {
        ok?: boolean;
        data?: { alreadyVerified?: boolean; emailSent?: boolean; message?: string };
        error?: { message?: string };
      } | null;

      if (!res.ok || !json?.ok) {
        setError(json?.error?.message ?? 'Could not resend verification email.');
        return;
      }

      if (json.data?.alreadyVerified) {
        setAlreadyVerified(true);
        setVerified(true);
        return;
      }

      setCountdown(45);
      setInfoMessage(json.data?.message ?? null);
      pushToast({
        title: json.data?.emailSent ? 'Verification email sent' : 'Email delivery unavailable',
        description: json.data?.message,
        tone: json.data?.emailSent ? 'success' : 'info',
      });
    } catch {
      setError('Network error while resending email.');
    } finally {
      setResending(false);
    }
  };

  if (verified) {
    return (
      <Card className="animate-fade-up rounded-2xl border-border/80 bg-surface/95 shadow-md backdrop-blur-md">
        <CardContent className="flex flex-col items-center py-10 text-center space-y-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-success-surface text-success">
            <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="text-xl font-semibold text-text-main">
            {alreadyVerified ? 'Account already verified' : 'Email verified'}
          </h1>
          <p className="text-sm text-text-muted max-w-xs">
            {alreadyVerified
              ? 'This email address is already verified. Sign in to access your portal.'
              : 'Your campus email is verified. Sign in to report items and receive matches.'}
          </p>
          <Button variant="primary" size="lg" onClick={() => router.push('/login')}>
            Continue to Sign In
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="animate-fade-up rounded-2xl border-border/80 bg-surface/95 shadow-md backdrop-blur-md">
      <CardHeader className="space-y-1.5">
        <div className="mb-1 flex h-10 w-10 items-center justify-center rounded-xl bg-accent-soft text-accent">
          <MailCheck className="h-5 w-5" aria-hidden="true" />
        </div>
        <CardTitle className="text-2xl font-bold tracking-tight">Verify your email</CardTitle>
        <CardDescription>
          Click the verification link sent to your inbox or enter the 6-digit code below.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        {infoMessage && <Alert tone="info">{infoMessage}</Alert>}
        {error && <Alert tone="error">{error}</Alert>}

        <div>
          <Label htmlFor="verify-email-input" required>
            Registered College Email
          </Label>
          <Input
            id="verify-email-input"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@college.edu.in"
            className="mt-1.5"
          />
        </div>

        <div
          className="flex justify-center gap-2 sm:gap-3"
          role="group"
          aria-label="6-digit verification code"
        >
          {digits.map((digit, idx) => (
            <input
              key={idx}
              ref={(el) => {
                refs.current[idx] = el;
              }}
              type="text"
              inputMode="numeric"
              maxLength={1}
              value={digit}
              aria-label={`Digit ${idx + 1}`}
              onChange={(e) => handleChange(idx, e.target.value)}
              onKeyDown={(e) => handleKeyDown(idx, e)}
              onPaste={handlePaste}
              className="h-12 w-11 rounded-[var(--radius-md)] border border-border bg-surface text-center text-lg font-semibold text-text-main focus:border-accent focus:outline-none sm:h-14 sm:w-12"
            />
          ))}
        </div>

        <Button
          variant="primary"
          size="lg"
          loading={submitting}
          className="w-full"
          onClick={() => void handleVerify()}
        >
          Verify Email
        </Button>

        <div className="flex items-center justify-between text-xs text-text-muted">
          <span>
            {countdown > 0 ? `Resend available in ${countdown}s` : 'Did not receive the email?'}
          </span>
          <button
            type="button"
            disabled={countdown > 0 || resending}
            onClick={() => void handleResend()}
            className="font-semibold text-accent hover:underline disabled:text-text-secondary disabled:no-underline cursor-pointer disabled:cursor-not-allowed"
          >
            {resending ? 'Sending...' : 'Resend email'}
          </button>
        </div>

        <p className="text-center text-xs text-text-muted">
          <Link href="/login" className="hover:underline">
            Back to sign in
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}

export default function VerifyOtpPage() {
  return (
    <Suspense fallback={<div className="h-80 rounded-2xl bg-surface/60 animate-pulse" />}>
      <VerifyOtpInner />
    </Suspense>
  );
}
