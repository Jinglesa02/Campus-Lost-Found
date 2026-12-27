'use client';

import { useEffect, useRef, useState, type ClipboardEvent, type KeyboardEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { CheckCircle2 } from 'lucide-react';
import {
  Alert,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  useToast,
} from '@/components/ui';

export default function VerifyOtpPage() {
  const router = useRouter();
  const { pushToast } = useToast();
  const [digits, setDigits] = useState(['', '', '', '', '', '']);
  const [error, setError] = useState<string | null>(null);
  const [verified, setVerified] = useState(false);
  const [countdown, setCountdown] = useState(45);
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

  const handleVerify = () => {
    const code = digits.join('');
    if (code.length < 6) {
      setError('Enter all 6 digits from your verification email.');
      return;
    }
    if (code === '000000') {
      setError('That code is invalid or expired. Please try again.');
      return;
    }
    setVerified(true);
    pushToast({ title: 'Email verified successfully', tone: 'success' });
  };

  if (verified) {
    return (
      <Card className="animate-fade-up">
        <CardContent className="flex flex-col items-center py-10 text-center space-y-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-success-surface text-success">
            <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="text-xl font-semibold text-text-main">Email verified</h1>
          <p className="text-sm text-text-muted">
            Your campus account is ready. You can now report items and receive matches.
          </p>
          <Button variant="primary" size="lg" onClick={() => router.push('/dashboard')}>
            Go to Dashboard
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="animate-fade-up">
      <CardHeader>
        <CardTitle className="text-xl">Verify your email</CardTitle>
        <CardDescription>
          Enter the 6-digit code sent to your college inbox. You can also paste the full code.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        {error && <Alert tone="error">{error}</Alert>}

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

        <Button variant="primary" size="lg" className="w-full" onClick={handleVerify}>
          Verify Code
        </Button>

        <div className="flex items-center justify-between text-xs text-text-muted">
          <span>
            {countdown > 0 ? `Resend available in ${countdown}s` : 'Did not receive the email?'}
          </span>
          <button
            type="button"
            disabled={countdown > 0}
            onClick={() => {
              setCountdown(45);
              pushToast({ title: 'New verification code sent (dev)', tone: 'info' });
            }}
            className="font-medium text-accent hover:underline disabled:text-text-secondary disabled:no-underline cursor-pointer disabled:cursor-not-allowed"
          >
            Resend code
          </button>
        </div>

        <p className="text-center text-xs text-text-muted">
          <Link href="/login" className="hover:underline">
            Back to login
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
