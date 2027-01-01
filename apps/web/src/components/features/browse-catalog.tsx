'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { SlidersHorizontal, Search, X } from 'lucide-react';
import { ITEM_STATUSES, type ItemStatus } from '@campus/types';

const WORKFLOW_STATUSES: readonly ItemStatus[] = ITEM_STATUSES.filter(
  (st) => st !== 'lost' && st !== 'found',
);
import { useDevStore } from '@/dev/dev-store';
import { ItemCard } from './item-card';
import {
  Badge,
  Button,
  Drawer,
  EmptyState,
  Input,
  Label,
  Pagination,
  Select,
  Skeleton,
  Tabs,
} from '@/components/ui';

type SortOption = 'newest' | 'oldest' | 'updated';
type TypeFilter = 'all' | 'lost' | 'found';

const PAGE_SIZE = 6;

export function BrowseCatalog({
  initialType = 'all',
  hideTypeTabs = false,
  title = 'Browse Campus Items',
  description = 'Search reported lost and found belongings across campus. Public listings never expose private verification details.',
  itemHrefPrefix = '/items',
  reportHrefPrefix = '/report',
}: {
  initialType?: TypeFilter;
  hideTypeTabs?: boolean;
  title?: string;
  description?: string;
  itemHrefPrefix?: string;
  reportHrefPrefix?: string;
}) {
  const { items, categories } = useDevStore();
  const [typeFilter, setTypeFilter] = useState<TypeFilter>(initialType);
  const [rawSearch, setRawSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [categoryId, setCategoryId] = useState('');
  const [locationQuery, setLocationQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [recentOnly, setRecentOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [page, setPage] = useState(1);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const sp = new URLSearchParams(window.location.search);
    const qParam = sp.get('q');
    const catParam = sp.get('category');
    if (qParam) {
      setRawSearch(qParam);
      setDebouncedSearch(qParam.trim().toLowerCase());
    }
    if (catParam) {
      const matchCat = categories.find((c) => c.slug === catParam || c.id === catParam);
      if (matchCat) setCategoryId(matchCat.id);
    }
  }, [categories]);

  useEffect(() => {
    setLoading(true);
    const timer = setTimeout(() => {
      setDebouncedSearch(rawSearch.trim().toLowerCase());
      setPage(1);
      setLoading(false);
    }, 220);
    return () => clearTimeout(timer);
  }, [rawSearch]);

  const suggestions = useMemo(() => {
    const q = rawSearch.trim().toLowerCase();
    if (q.length < 2) return [];
    return items
      .filter(
        (item) =>
          item.name.toLowerCase().includes(q) || item.categoryName.toLowerCase().includes(q),
      )
      .slice(0, 5);
  }, [items, rawSearch]);

  const filtered = useMemo(() => {
    const weekAgo = new Date(Date.now() - 7 * 86400000).toISOString().slice(0, 10);
    const result = items.filter((item) => {
      if (typeFilter !== 'all' && item.type !== typeFilter) return false;
      if (categoryId && item.categoryId !== categoryId) return false;
      if (statusFilter && item.status !== statusFilter) return false;
      if (dateFrom && item.incidentDate < dateFrom) return false;
      if (recentOnly && item.incidentDate < weekAgo) return false;
      if (
        locationQuery &&
        !item.locationBreadcrumb.toLowerCase().includes(locationQuery.toLowerCase())
      ) {
        return false;
      }
      if (debouncedSearch) {
        const hay =
          `${item.name} ${item.categoryName} ${item.locationBreadcrumb} ${item.description}`.toLowerCase();
        if (!hay.includes(debouncedSearch)) return false;
      }
      return true;
    });

    return [...result].sort((a, b) => {
      if (sortBy === 'oldest') return a.createdAt.localeCompare(b.createdAt);
      if (sortBy === 'updated') return b.updatedAt.localeCompare(a.updatedAt);
      return b.createdAt.localeCompare(a.createdAt);
    });
  }, [
    items,
    typeFilter,
    categoryId,
    statusFilter,
    dateFrom,
    recentOnly,
    locationQuery,
    debouncedSearch,
    sortBy,
  ]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const activeChips: { label: string; clear: () => void }[] = [];
  if (!hideTypeTabs && typeFilter !== 'all') {
    activeChips.push({
      label: `Type: ${typeFilter === 'lost' ? 'Lost' : 'Found'}`,
      clear: () => setTypeFilter('all'),
    });
  }
  if (categoryId) {
    const cat = categories.find((c) => c.id === categoryId);
    activeChips.push({
      label: `Category: ${cat?.name ?? categoryId}`,
      clear: () => setCategoryId(''),
    });
  }
  if (locationQuery) {
    activeChips.push({ label: `Location: ${locationQuery}`, clear: () => setLocationQuery('') });
  }
  if (statusFilter) {
    activeChips.push({
      label: `Status: ${statusFilter.replace(/_/g, ' ')}`,
      clear: () => setStatusFilter(''),
    });
  }
  if (dateFrom) {
    activeChips.push({ label: `From: ${dateFrom}`, clear: () => setDateFrom('') });
  }
  if (recentOnly) {
    activeChips.push({ label: 'Last 7 days', clear: () => setRecentOnly(false) });
  }

  const clearAll = () => {
    setRawSearch('');
    setDebouncedSearch('');
    if (!hideTypeTabs) setTypeFilter('all');
    setCategoryId('');
    setLocationQuery('');
    setStatusFilter('');
    setDateFrom('');
    setRecentOnly(false);
    setPage(1);
  };

  const filterControls = (
    <div className="space-y-4">
      {!hideTypeTabs && (
        <div>
          <Label htmlFor="filter-type">Report type</Label>
          <Select
            id="filter-type"
            value={typeFilter}
            onChange={(e) => {
              setTypeFilter(e.target.value as TypeFilter);
              setPage(1);
            }}
            className="mt-1.5"
          >
            <option value="all">All reports</option>
            <option value="lost">Lost</option>
            <option value="found">Found</option>
          </Select>
        </div>
      )}

      <div>
        <Label htmlFor="filter-category">Category</Label>
        <Select
          id="filter-category"
          value={categoryId}
          onChange={(e) => {
            setCategoryId(e.target.value);
            setPage(1);
          }}
          className="mt-1.5"
        >
          <option value="">All categories</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </Select>
      </div>

      <div>
        <Label htmlFor="filter-location">Location</Label>
        <Input
          id="filter-location"
          placeholder="Building or area"
          value={locationQuery}
          onChange={(e) => {
            setLocationQuery(e.target.value);
            setPage(1);
          }}
          className="mt-1.5"
        />
      </div>

      <div>
        <Label htmlFor="filter-status">Status</Label>
        <Select
          id="filter-status"
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value as ItemStatus | '');
            setPage(1);
          }}
          className="mt-1.5"
        >
          <option value="">Any workflow stage</option>
          {WORKFLOW_STATUSES.map((st) => (
            <option key={st} value={st}>
              {st.replace(/_/g, ' ')}
            </option>
          ))}
        </Select>
      </div>

      <div>
        <Label htmlFor="filter-date">Reported Since</Label>
        <Input
          id="filter-date"
          type="date"
          value={dateFrom}
          onChange={(e) => {
            setDateFrom(e.target.value);
            setPage(1);
          }}
          className="mt-1.5"
        />
      </div>

      <label className="flex items-center gap-2 text-sm text-text-main cursor-pointer">
        <input
          type="checkbox"
          checked={recentOnly}
          onChange={(e) => {
            setRecentOnly(e.target.checked);
            setPage(1);
          }}
          className="h-4 w-4 rounded accent-accent"
        />
        Recently reported (last 7 days)
      </label>

      {activeChips.length > 0 && (
        <Button variant="ghost" size="sm" onClick={clearAll} className="w-full">
          Clear all filters
        </Button>
      )}
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold tracking-tight text-text-main">{title}</h1>
          <p className="mt-1.5 max-w-xl text-sm text-text-muted leading-relaxed">{description}</p>
        </div>
        {!hideTypeTabs && (
          <Tabs
            className="self-start sm:self-end shrink-0"
            tabs={[
              { id: 'all', label: 'All', count: items.length },
              { id: 'lost', label: 'Lost', count: items.filter((i) => i.type === 'lost').length },
              {
                id: 'found',
                label: 'Found',
                count: items.filter((i) => i.type === 'found').length,
              },
            ]}
            activeTab={typeFilter}
            onChange={(id) => {
              setTypeFilter(id as TypeFilter);
              setPage(1);
            }}
          />
        )}
      </div>

      {/* Search & Sort Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-secondary"
            aria-hidden="true"
          />
          <Input
            type="search"
            aria-label="Search campus items"
            placeholder="Search by item name, category, location, or description..."
            value={rawSearch}
            onFocus={() => setShowSuggestions(true)}
            onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
            onChange={(e) => setRawSearch(e.target.value)}
            className="pl-10"
          />
          {showSuggestions && suggestions.length > 0 && (
            <div className="absolute z-30 mt-1.5 w-full overflow-hidden rounded-[var(--radius-md)] border border-border bg-surface shadow-md">
              {suggestions.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onMouseDown={() => {
                    setRawSearch(s.name);
                    setShowSuggestions(false);
                  }}
                  className="flex w-full items-center justify-between px-3.5 py-2.5 text-left text-sm hover:bg-surface-subtle cursor-pointer"
                >
                  <span className="font-medium text-text-main">{s.name}</span>
                  <span className="text-xs text-text-muted">{s.categoryName}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            variant="outline"
            size="md"
            onClick={() => setMobileFiltersOpen(true)}
            className="lg:hidden"
          >
            <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
            Filters{activeChips.length > 0 ? ` (${activeChips.length})` : ''}
          </Button>
          <div className="w-44">
            <Select
              aria-label="Sort items"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="updated">Recently updated</option>
            </Select>
          </div>
        </div>
      </div>

      {activeChips.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          {activeChips.map((chip) => (
            <Badge key={chip.label} tone="accent" className="pr-1.5">
              <span>{chip.label}</span>
              <button
                type="button"
                onClick={chip.clear}
                aria-label={`Remove ${chip.label}`}
                className="rounded-full p-0.5 hover:bg-accent/20 cursor-pointer"
              >
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            </Badge>
          ))}
          <button
            type="button"
            onClick={clearAll}
            className="text-xs font-medium text-accent hover:underline cursor-pointer"
          >
            Clear filters
          </button>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
        {/* Desktop filter sidebar */}
        <aside className="hidden lg:block">
          <div className="sticky top-24 rounded-[var(--radius-lg)] border border-border bg-surface p-5 shadow-xs">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-text-main">Filters</h2>
              {activeChips.length > 0 && (
                <button
                  type="button"
                  onClick={clearAll}
                  className="text-xs text-accent hover:underline cursor-pointer"
                >
                  Reset
                </button>
              )}
            </div>
            {filterControls}
          </div>
        </aside>

        {/* Results Grid */}
        <section aria-label="Search results" className="space-y-6">
          <div className="flex items-center justify-between text-xs text-text-muted">
            <span>
              Showing <span className="font-semibold text-text-main">{filtered.length}</span>{' '}
              {filtered.length === 1 ? 'item' : 'items'}
            </span>
          </div>

          {loading ? (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="overflow-hidden rounded-[var(--radius-lg)] border border-border bg-surface p-4 space-y-3"
                >
                  <Skeleton className="aspect-[16/10] w-full" />
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                  <Skeleton className="h-3 w-2/3" />
                </div>
              ))}
            </div>
          ) : paginated.length === 0 ? (
            <EmptyState
              title="No matching items found"
              description="Try clearing a filter or report this item so our matching engine can alert you automatically when someone posts a match."
              action={
                <div className="flex flex-wrap justify-center gap-2.5">
                  <Button variant="outline" onClick={clearAll}>
                    Clear Filters
                  </Button>
                  <Link href={typeFilter === 'found' ? `${reportHrefPrefix}/found` : `${reportHrefPrefix}/lost`}>
                    <Button variant="primary">Report an Item</Button>
                  </Link>
                </div>
              }
            />
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {paginated.map((item) => (
                <ItemCard key={item.id} item={item} href={`${itemHrefPrefix}/${item.id}`} />
              ))}
            </div>
          )}

          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </section>
      </div>

      {/* Mobile Filters Bottom Sheet */}
      <Drawer
        open={mobileFiltersOpen}
        onClose={() => setMobileFiltersOpen(false)}
        title="Filter Items"
        description="Narrow campus listings by category, location, status, or date."
        side="bottom"
      >
        {filterControls}
        <div className="mt-6">
          <Button variant="primary" className="w-full" onClick={() => setMobileFiltersOpen(false)}>
            Apply Filters ({filtered.length})
          </Button>
        </div>
      </Drawer>
    </div>
  );
}
