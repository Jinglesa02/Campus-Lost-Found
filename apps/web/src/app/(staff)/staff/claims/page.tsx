'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Search } from 'lucide-react';
import { useDevStore } from '@/dev/dev-store';
import {
  Badge,
  Button,
  Input,
  Select,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableWrapper,
} from '@/components/ui';

export default function StaffClaimsQueuePage() {
  const { claims, items, users } = useDevStore();
  const [statusFilter, setStatusFilter] = useState('all');
  const [query, setQuery] = useState('');

  const filtered = claims.filter((c) => {
    if (statusFilter !== 'all' && c.status !== statusFilter) return false;
    const item = items.find((i) => i.id === c.itemId);
    const user = users.find((u) => u.id === c.claimantId);
    const hay = `${c.id} ${item?.name ?? ''} ${user?.fullName ?? ''}`.toLowerCase();
    return hay.includes(query.trim().toLowerCase());
  });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-text-main">Claims Queue</h1>
        <p className="mt-1 text-sm text-text-muted">
          Review ownership claims and compare proof with sealed item details.
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1 max-w-sm">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-secondary"
            aria-hidden="true"
          />
          <Input
            placeholder="Search claim ID, item, or claimant..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        <div className="w-52">
          <Select
            aria-label="Filter claim status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All statuses</option>
            <option value="pending">Pending</option>
            <option value="more_info_requested">More Info Requested</option>
            <option value="approved">Approved</option>
            <option value="ready_for_collection">Ready for Collection</option>
            <option value="returned">Returned</option>
            <option value="rejected">Rejected</option>
          </Select>
        </div>
      </div>

      <TableWrapper>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Claim ID</TableHead>
              <TableHead>Item</TableHead>
              <TableHead>Claimant</TableHead>
              <TableHead>Submitted</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((claim) => {
              const item = items.find((i) => i.id === claim.itemId);
              const user = users.find((u) => u.id === claim.claimantId);
              return (
                <TableRow key={claim.id}>
                  <TableCell className="font-mono text-xs text-text-muted">{claim.id}</TableCell>
                  <TableCell className="font-medium">{item?.name ?? claim.itemId}</TableCell>
                  <TableCell>{user?.fullName ?? claim.claimantId}</TableCell>
                  <TableCell className="text-text-muted">{claim.createdAt.slice(0, 10)}</TableCell>
                  <TableCell>
                    <Badge
                      tone={
                        claim.status === 'rejected'
                          ? 'error'
                          : claim.status === 'returned' || claim.status === 'approved'
                            ? 'success'
                            : 'warning'
                      }
                    >
                      {claim.status.replace(/_/g, ' ')}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Link href={`/staff/claims/${claim.id}`}>
                      <Button variant="outline" size="sm">
                        Review
                      </Button>
                    </Link>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableWrapper>
    </div>
  );
}
