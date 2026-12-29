'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  Backpack,
  Bell,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  CreditCard,
  CupSoda,
  FilePlus2,
  Handshake,
  Headphones,
  History,
  KeyRound,
  Lock,
  Search,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Wallet,
} from 'lucide-react';
import { useDevStore } from '@/dev/dev-store';
import { HeroBelongingsIllustration } from '@/components/illustrations/hero-belongings';
import { ItemCard } from '@/components/features/item-card';
import {
  Accordion,
  Badge,
  Button,
  Card,
  CardContent,
  ProgressBar,
  type AccordionItemData,
} from '@/components/ui';

const QUICK_CATEGORIES = [
  { label: 'ID Cards', slug: 'id-cards', icon: CreditCard, pill: 'bg-indigo-500/12 border-indigo-400/35 text-text-main hover:bg-indigo-500/20', iconCls: 'text-indigo-500' },
  { label: 'Electronics', slug: 'electronics', icon: Smartphone, pill: 'bg-sky-500/12 border-sky-400/35 text-text-main hover:bg-sky-500/20', iconCls: 'text-sky-500' },
  { label: 'Keys', slug: 'keys', icon: KeyRound, pill: 'bg-amber-500/12 border-amber-400/35 text-text-main hover:bg-amber-500/20', iconCls: 'text-amber-500' },
  { label: 'Wallets', slug: 'wallets', icon: Wallet, pill: 'bg-rose-500/12 border-rose-400/35 text-text-main hover:bg-rose-500/20', iconCls: 'text-rose-500' },
  { label: 'Bags', slug: 'bags', icon: Backpack, pill: 'bg-violet-500/12 border-violet-400/35 text-text-main hover:bg-violet-500/20', iconCls: 'text-violet-500' },
  { label: 'Bottles', slug: 'water-bottles', icon: CupSoda, pill: 'bg-teal-500/12 border-teal-400/35 text-text-main hover:bg-teal-500/20', iconCls: 'text-teal-500' },
  { label: 'Books', slug: 'books-and-notes', icon: BookOpen, pill: 'bg-emerald-500/12 border-emerald-400/35 text-text-main hover:bg-emerald-500/20', iconCls: 'text-emerald-500' },
  { label: 'Accessories', slug: 'accessories', icon: Headphones, pill: 'bg-orange-500/12 border-orange-400/35 text-text-main hover:bg-orange-500/20', iconCls: 'text-orange-500' },
];

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Report an Item',
    description:
      'Log a lost or found belonging with campus location, date, description, and an optional photo.',
    icon: FilePlus2,
    iconWrap: 'bg-indigo-100 text-indigo-600',
    accentBar: 'border-t-indigo-500',
  },
  {
    step: '02',
    title: 'Discover a Match',
    description:
      'Our weighted rule-based engine compares category, name, location, date, and keywords automatically.',
    icon: Sparkles,
    iconWrap: 'bg-violet-100 text-violet-600',
    accentBar: 'border-t-violet-500',
  },
  {
    step: '03',
    title: 'Verify Ownership',
    description:
      'Submit private details only the true owner knows. Authorized staff review every claim carefully.',
    icon: ShieldCheck,
    iconWrap: 'bg-amber-100 text-amber-600',
    accentBar: 'border-t-amber-500',
  },
  {
    step: '04',
    title: 'Get It Back',
    description:
      'Collect your item with your campus photo ID through a recorded handover and receive a digital receipt.',
    icon: Handshake,
    iconWrap: 'bg-emerald-100 text-emerald-600',
    accentBar: 'border-t-emerald-500',
  },
];

const FAQ_ITEMS: AccordionItemData[] = [
  {
    id: 'faq-report',
    question: 'How do I report a lost or found item?',
    answer:
      'Sign in with your college email and click "Report Lost" or "Report Found". Add the item name, category, location, date, and an optional photo. For found items, include private identifying details so staff can verify the rightful owner.',
  },
  {
    id: 'faq-claim',
    question: 'How does ownership verification work?',
    answer:
      'When you spot your item, click "Claim This Item" and share private details such as stickers, scratches, engravings, or contents inside. Campus staff compare your proof side-by-side with hidden report details before approving collection.',
  },
  {
    id: 'faq-privacy',
    question: 'Who can see private identifying details?',
    answer:
      'Only authorized campus staff with claim-verification permission can view hidden details. They are never displayed on public item cards, search results, notifications, emails, or digital receipts.',
  },
  {
    id: 'faq-retention',
    question: 'How long are reported items kept active?',
    answer:
      'Reports stay active for 30 days by default (configurable by your campus admin). You receive a reminder before expiry. Physically deposited unclaimed items follow campus retention policy before central storage transfer.',
  },
  {
    id: 'faq-id',
    question: 'What ID do I need when collecting an approved item?',
    answer:
      'Bring your valid physical campus photo ID (or approved institutional identification) to the Lost & Found desk. Even once QR handover arrives in Release 3, identity verification is always completed by staff.',
  },
  {
    id: 'faq-deposit',
    question: 'Do I have to drop off high-value found items at the desk?',
    answer:
      'Yes. Phones, wallets, ID cards, and keys follow the campus physical deposit policy. Reporting online helps notify the owner immediately, and dropping the item off ensures safe custody until verified handover.',
  },
];

export default function LandingPage() {
  const router = useRouter();
  const { items, categories } = useDevStore();
  const [heroSearch, setHeroSearch] = useState('');

  const activeFoundCount = items.filter((i) => i.type === 'found' && i.status !== 'returned' && i.status !== 'expired').length;
  const activeLostCount = items.filter((i) => i.type === 'lost' && i.status !== 'returned' && i.status !== 'expired').length;
  const returnedCount = items.filter((i) => i.status === 'returned').length;

  const liveMetrics = [
    { value: String(activeFoundCount), label: 'Active found listings ready to browse', dot: 'bg-indigo-500' },
    { value: String(activeLostCount), label: 'Active lost reports waiting for a match', dot: 'bg-amber-500' },
    { value: String(returnedCount), label: 'Items recorded as returned in this catalog', dot: 'bg-emerald-500' },
    { value: String(categories.length), label: 'Supported campus item categories', dot: 'bg-rose-500' },
  ];

  const recentFound = items.filter((i) => i.type === 'found' && i.status !== 'expired').slice(0, 3);
  const recentLost = items.filter((i) => i.type === 'lost' && i.status !== 'expired').slice(0, 3);

  const onHeroSearch = (e: FormEvent) => {
    e.preventDefault();
    const q = heroSearch.trim();
    router.push(q ? `/browse?q=${encodeURIComponent(q)}` : '/browse');
  };

  return (
    <div className="overflow-x-clip page-atmosphere">
      {/* ================================================================
          HERO — Layered ambient editorial stage with live recovery cards
          ================================================================ */}
      <section className="relative border-b border-border/80 hero-ambient">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 hero-dot-grid opacity-55 [mask-image:radial-gradient(ellipse_at_center,black_40%,transparent_80%)]"
        />

        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 py-14 sm:px-6 lg:grid-cols-[1.08fr_1fr] lg:py-20">
          {/* Left column: Copy, CTAs, Instant Search */}
          <div className="space-y-6 animate-fade-up">
            <div className="inline-flex items-center gap-2 rounded-full border border-accent/30 bg-surface/90 px-3.5 py-1.5 text-xs font-medium text-text-main shadow-xs backdrop-blur-sm">
              <span className="flex h-2 w-2 rounded-full bg-success" aria-hidden="true" />
              Centralized campus lost &amp; found
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-text-main leading-[1.14] sm:text-5xl">
              Lost Something?{' '}
              <span className="bg-gradient-to-r from-indigo-600 via-violet-500 to-teal-500 bg-clip-text text-transparent">
                Let&apos;s Help You Find It.
              </span>
            </h1>

            <p className="max-w-xl text-base text-text-muted leading-relaxed sm:text-lg">
              A smarter way to report, discover and recover lost belongings. Connect with your
              campus community and reunite with what matters.
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link href="/report/lost">
                <Button variant="primary" size="lg" className="shadow-sm">
                  Report an Item
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </Link>
              <Link href="/browse">
                <Button variant="outline" size="lg" className="bg-surface/90">
                  Browse Items
                </Button>
              </Link>
            </div>

            {/* Inline Quick Search */}
            <form
              onSubmit={onHeroSearch}
              className="flex max-w-lg items-center gap-2 rounded-full border border-border bg-surface p-1.5 shadow-sm focus-within:border-accent focus-within:ring-2 focus-within:ring-accent/15 transition-all"
            >
              <Search className="ml-3.5 h-4.5 w-4.5 shrink-0 text-secondary" aria-hidden="true" />
              <input
                type="search"
                value={heroSearch}
                onChange={(e) => setHeroSearch(e.target.value)}
                aria-label="Quick search lost and found items"
                placeholder="Try “headphones”, “blue wallet”, or “ID card”..."
                className="h-10 min-w-0 flex-1 bg-transparent text-sm text-text-main placeholder:text-text-muted focus:outline-none"
              />
              <Button type="submit" variant="accent" size="sm" className="rounded-full px-5">
                Search
              </Button>
            </form>

            {/* Trust badges */}
            <div className="flex flex-wrap gap-x-6 gap-y-2 pt-1 text-xs font-medium text-text-muted">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-success" aria-hidden="true" />
                Verified college emails
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Lock className="h-4 w-4 text-accent" aria-hidden="true" />
                Hidden details protected
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-secondary" aria-hidden="true" />
                Staff-verified handovers
              </span>
            </div>
          </div>

          {/* Right column: Elevated showcase card + floating live-state micro-cards */}
          <div className="relative mx-auto w-full max-w-md lg:max-w-none">
            <div className="relative rounded-[28px] border border-border bg-surface/90 p-5 shadow-lg backdrop-blur-sm sm:p-6">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-text-muted">
                  Campus Recovery Hub
                </span>
                <Badge tone="success">
                  <span className="h-1.5 w-1.5 rounded-full bg-success" aria-hidden="true" />
                  Live Matching
                </Badge>
              </div>
              <HeroBelongingsIllustration className="w-full" />
            </div>

            {/* Floating micro-card: Top Left (Match alert) */}
            <div className="animate-float-slow absolute -left-2 bottom-24 hidden max-w-[215px] rounded-2xl border border-border bg-surface p-3 shadow-md sm:block lg:-left-10">
              <div className="flex items-start gap-2.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-success-surface text-success">
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-text-main leading-tight">
                    91% High Match
                  </p>
                  <p className="mt-0.5 text-[11px] text-text-muted truncate">
                    Headphones · Library 2F
                  </p>
                </div>
              </div>
            </div>

            {/* Floating micro-card: Bottom Right (Verified handover) */}
            <div className="animate-float-delayed absolute -bottom-4 right-2 hidden max-w-[225px] rounded-2xl border border-border bg-surface p-3 shadow-md sm:block lg:-right-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent">
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-text-main leading-tight">
                    Ownership Verified
                  </p>
                  <p className="mt-0.5 text-[11px] text-text-muted truncate">
                    Digital receipt issued
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================
          HIGHLIGHTS STRIP — Subtle editorial band
          ================================================================ */}
      <section className="border-b border-border/80 band-highlights backdrop-blur-sm">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-6 px-4 py-8 sm:px-6 lg:grid-cols-4">
          {liveMetrics.map((m) => (
            <div key={m.label} className="space-y-1">
              <div className="flex items-center gap-2">
                <span className={`h-2.5 w-2.5 rounded-full ${m.dot}`} aria-hidden="true" />
                <p className="text-xl font-bold tracking-tight text-text-main sm:text-2xl">
                  {m.value}
                </p>
              </div>
              <p className="text-xs text-text-muted leading-relaxed">{m.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ================================================================
          CATEGORY QUICK EXPLORER
          ================================================================ */}
      <section className="mx-auto max-w-6xl px-4 pt-14 pb-6 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-text-muted">
            Explore by category
          </h2>
          <Link href="/browse" className="text-xs font-semibold text-accent hover:underline">
            All 10 categories →
          </Link>
        </div>
        <div className="flex flex-wrap gap-2.5">
          {QUICK_CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            return (
              <Link
                key={cat.slug}
                href={`/browse?category=${cat.slug}`}
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold shadow-xs transition-all hover:-translate-y-0.5 ${cat.pill}`}
              >
                <Icon className={`h-4 w-4 ${cat.iconCls}`} aria-hidden="true" />
                {cat.label}
              </Link>
            );
          })}
        </div>
      </section>

      {/* ================================================================
          HOW IT WORKS — Connected horizontal stepper
          ================================================================ */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-accent">How It Works</p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-text-main sm:text-3xl">
            Four simple steps from lost to returned
          </h2>
        </div>

        <div className="relative mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {/* Desktop dashed connector line */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-10 right-10 top-10 hidden border-t-2 border-dashed border-accent/35 lg:block"
          />

          {HOW_IT_WORKS.map((step) => {
            const Icon = step.icon;
            return (
              <Card
                key={step.step}
                className={`relative z-10 border-border border-t-4 ${step.accentBar} bg-surface transition-all duration-[var(--duration-base)] hover:-translate-y-0.5 hover:shadow-md`}
              >
                <CardContent className="p-6 space-y-3.5">
                  <div className="flex items-center justify-between">
                    <span className={`flex h-11 w-11 items-center justify-center rounded-2xl shadow-xs ${step.iconWrap}`}>
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="rounded-full bg-surface-subtle px-2.5 py-0.5 text-[11px] font-bold text-text-muted">
                      STEP {step.step}
                    </span>
                  </div>
                  <h3 className="text-base font-semibold text-text-main">{step.title}</h3>
                  <p className="text-sm text-text-muted leading-relaxed">{step.description}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

      {/* ================================================================
          BENTO PLATFORM FEATURES — Asymmetric editorial showcase
          ================================================================ */}
      <section className="border-y border-border/80 band-features">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-accent">
              Platform Features
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-text-main sm:text-3xl">
              Built for trust, clarity, and faster reunions
            </h2>
          </div>

          <div className="mt-9 grid gap-5 lg:grid-cols-3">
            {/* Wide Bento Card: Smart Item Matching with visual breakdown preview */}
            <Card className="lg:col-span-2 bg-surface/90 border-border overflow-hidden">
              <CardContent className="grid h-full items-center gap-6 p-7 sm:grid-cols-[1.1fr_1fr]">
                <div className="space-y-3">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-accent text-white shadow-xs">
                    <Sparkles className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="text-lg font-bold text-text-main">Smart Item Matching</h3>
                  <p className="text-sm text-text-muted leading-relaxed">
                    Our deterministic rule-based engine scores compatible reports using category,
                    name similarity, location hierarchy, date proximity, and keywords—explaining
                    every point transparently.
                  </p>
                </div>

                {/* Live-style score breakdown visual */}
                <div className="space-y-2.5 rounded-2xl border border-border bg-surface p-4 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-text-main">Match Breakdown</span>
                    <Badge tone="success">91% High</Badge>
                  </div>
                  <div className="space-y-2 text-[11px]">
                    <div className="space-y-1">
                      <div className="flex justify-between text-text-muted">
                        <span>Category</span>
                        <span className="font-semibold text-text-main">35 / 35</span>
                      </div>
                      <ProgressBar value={35} max={35} tone="success" />
                    </div>
                    <div className="space-y-1">
                      <div className="flex justify-between text-text-muted">
                        <span>Item Name</span>
                        <span className="font-semibold text-text-main">22 / 25</span>
                      </div>
                      <ProgressBar value={22} max={25} tone="accent" />
                    </div>
                    <div className="space-y-1">
                      <div className="flex justify-between text-text-muted">
                        <span>Location</span>
                        <span className="font-semibold text-text-main">20 / 20</span>
                      </div>
                      <ProgressBar value={20} max={20} tone="success" />
                    </div>
                    <div className="space-y-1">
                      <div className="flex justify-between text-text-muted">
                        <span>Date Proximity</span>
                        <span className="font-semibold text-text-main">10 / 10</span>
                      </div>
                      <ProgressBar value={10} max={10} tone="success" />
                    </div>
                    <div className="space-y-1">
                      <div className="flex justify-between text-text-muted">
                        <span>Description Keywords</span>
                        <span className="font-semibold text-text-main">4 / 10</span>
                      </div>
                      <ProgressBar value={4} max={10} tone="accent" />
                    </div>
                    <div className="flex items-center justify-between border-t border-border pt-2 text-[11px] font-semibold text-text-main">
                      <span>Total Match Score</span>
                      <span>91 / 100</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Dark Navy Accent Card: Secure Ownership Verification */}
            <Card className="bg-primary text-white border-transparent shadow-md">
              <CardContent className="flex h-full flex-col justify-between p-7 space-y-5">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white/12 text-accent">
                  <Lock className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="space-y-2.5">
                  <h3 className="text-lg font-bold">Secure Ownership Verification</h3>
                  <p className="text-sm text-white/80 leading-relaxed">
                    Private identifying details live in an isolated database table protected by
                    strict row-level security. Only authorized staff can inspect them during claim
                    review.
                  </p>
                </div>
                <div className="inline-flex items-center gap-2 text-xs font-medium text-indigo-200">
                  <ShieldCheck className="h-4 w-4 text-emerald-300" aria-hidden="true" />
                  Zero leakage in public APIs or receipts
                </div>
              </CardContent>
            </Card>

            {/* 4 Supporting Feature Cards */}
            <Card className="bg-surface/90 border-border hover:border-sky-400/60 transition-colors">
              <CardContent className="p-6 space-y-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-500/15 text-sky-500">
                  <Search className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="text-base font-semibold text-text-main">
                  Centralized Item Discovery
                </h3>
                <p className="text-sm text-text-muted leading-relaxed">
                  Replace buried group chats with one fast, searchable, filterable campus directory.
                </p>
              </CardContent>
            </Card>

            <Card className="bg-surface/90 border-border hover:border-amber-400/60 transition-colors">
              <CardContent className="p-6 space-y-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/15 text-amber-500">
                  <Bell className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="text-base font-semibold text-text-main">Real-Time Notifications</h3>
                <p className="text-sm text-text-muted leading-relaxed">
                  Idempotent alerts for potential matches, approvals, info requests, and expiry
                  reminders.
                </p>
              </CardContent>
            </Card>

            <Card className="bg-surface/90 border-border hover:border-emerald-400/60 transition-colors">
              <CardContent className="p-6 space-y-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-500">
                  <ClipboardCheck className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="text-base font-semibold text-text-main">Staff-Managed Handover</h3>
                <p className="text-sm text-text-muted leading-relaxed">
                  Every physical pickup verifies institutional ID and issues a sanitized digital
                  receipt atomically.
                </p>
              </CardContent>
            </Card>

            <Card className="lg:col-span-3 bg-surface/90 border-border">
              <CardContent className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-500/15 text-violet-500">
                    <History className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="text-base font-semibold text-text-main">Transparent Tracking</h3>
                    <p className="mt-0.5 text-sm text-text-muted">
                      Every report and claim tracks its full status history from submission to
                      verified return.
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2 text-xs font-medium text-text-muted">
                  <Clock className="h-4 w-4 text-accent" aria-hidden="true" />
                  Full audit trail preserved
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* ================================================================
          RECENTLY FOUND & LOST ITEMS
          ================================================================ */}
      <section className="mx-auto max-w-6xl space-y-14 px-4 py-16 sm:px-6">
        <div className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-accent">
                Live Directory
              </p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-text-main">
                Recently Found Items
              </h2>
              <p className="mt-1 text-sm text-text-muted">
                Spot something familiar? Verify ownership securely to claim it.
              </p>
            </div>
            <Link
              href="/browse/found"
              className="inline-flex items-center gap-1 text-sm font-semibold text-accent hover:underline"
            >
              View all found items
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {recentFound.map((item) => (
              <ItemCard key={item.id} item={item} />
            ))}
          </div>
        </div>

        <div className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-text-main">
                Recently Reported Lost Items
              </h2>
              <p className="mt-1 text-sm text-text-muted">
                Found one of these around campus? Submit a found report to notify the owner.
              </p>
            </div>
            <Link
              href="/browse/lost"
              className="inline-flex items-center gap-1 text-sm font-semibold text-accent hover:underline"
            >
              View all lost items
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {recentLost.map((item) => (
              <ItemCard key={item.id} item={item} />
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================
          BENEFITS — Clean 3-column role strip
          ================================================================ */}
      <section className="border-y border-border/80 band-benefits">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 py-16 sm:px-6 lg:grid-cols-3">
          {[
            {
              title: 'For Students',
              border: 'border-t-4 border-t-indigo-500',
              body: 'No more scrolling through dozens of group chats. Post once, get automatic match alerts, and track every claim transparently.',
            },
            {
              title: 'For Campus Staff',
              border: 'border-t-4 border-t-emerald-500',
              body: 'Organized inventory, physical deposit tracking, side-by-side verification, and recorded digital handover receipts.',
            },
            {
              title: 'For Administrators',
              border: 'border-t-4 border-t-amber-500',
              body: 'Configurable policies, allowed email domains, role-based access control, analytics, and a complete immutable audit trail.',
            },
          ].map((b) => (
            <div key={b.title} className={`rounded-2xl border border-border bg-surface/90 p-6 shadow-xs ${b.border}`}>
              <h3 className="text-base font-semibold text-text-main">{b.title}</h3>
              <p className="mt-2 text-sm text-text-muted leading-relaxed">{b.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ================================================================
          FAQ
          ================================================================ */}
      <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <div className="mb-8 text-center">
          <p className="text-xs font-semibold uppercase tracking-wider text-accent">FAQ</p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-text-main sm:text-3xl">
            Frequently asked questions
          </h2>
        </div>
        <Accordion items={FAQ_ITEMS} />
      </section>

      {/* ================================================================
          FINAL CALL-TO-ACTION BAND
          ================================================================ */}
      <section className="px-4 pb-20 sm:px-6">
        <div className="relative mx-auto max-w-6xl overflow-hidden rounded-[28px] bg-gradient-to-br from-[#1E1B4B] via-[#3730A3] to-[#0F766E] px-8 py-12 text-white shadow-lg sm:px-12 sm:py-14">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full border border-white/10 bg-accent/15"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 left-12 h-56 w-56 rounded-full bg-white/5"
          />

          <div className="relative flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-xl space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-accent">
                Ready to get started?
              </p>
              <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                Help keep our campus community connected.
              </h2>
              <p className="text-sm text-white/80 leading-relaxed sm:text-base">
                Whether you lost something essential or picked up an item left behind, file a
                report so campus staff and matching rules can help reconnect it.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href="/report/lost">
                <Button variant="accent" size="lg" className="shadow-sm">
                  Report Lost
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </Link>
              <Link href="/report/found">
                <Button
                  variant="outline"
                  size="lg"
                  className="bg-white text-[#1E1B4B] border-transparent hover:bg-indigo-50"
                >
                  Report Found
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
