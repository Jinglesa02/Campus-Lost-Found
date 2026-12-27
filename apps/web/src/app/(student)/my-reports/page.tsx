'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Eye, Plus, Trash2 } from 'lucide-react';
import { useDevStore } from '@/dev/dev-store';
import {
  Button,
  Card,
  CardContent,
  ConfirmDialog,
  EmptyState,
  Select,
  StatusBadge,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableWrapper,
  useToast,
} from '@/components/ui';

export default function MyReportsPage() {
  const { items, matches, withdrawItem } = useDevStore();
  const { pushToast } = useToast();
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [withdrawId, setWithdrawId] = useState<string | null>(null);

  const myReports = useMemo(() => {
    return items.filter((item) => {
      if (!item.isOwner) return false;
      if (typeFilter !== 'all' && item.type !== typeFilter) return false;
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      return true;
    });
  }, [items, typeFilter, statusFilter]);

  const matchCountFor = (itemId: string) =>
    matches.filter((m) => m.lostItemId === itemId || m.foundItemId === itemId).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-text-main">My Reports</h1>
          <p className="mt-1 text-sm text-text-muted">
            Manage your submitted lost and found reports, inspect matches, or withdraw resolved
            items.
          </p>
        </div>
        <Link href="/report/lost">
          <Button variant="primary">
            <Plus className="h-4 w-4" aria-hidden="true" />
            New Report
          </Button>
        </Link>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="w-40">
          <Select
            aria-label="Filter by report type"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
          >
            <option value="all">All types</option>
            <option value="lost">Lost</option>
            <option value="found">Found</option>
          </Select>
        </div>
        <div className="w-48">
          <Select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">Any status</option>
            <option value="lost">Lost</option>
            <option value="found">Found</option>
            <option value="claim_requested">Claim Requested</option>
            <option value="returned">Returned</option>
            <option value="expired">Expired</option>
          </Select>
        </div>
      </div>

      {myReports.length === 0 ? (
        <EmptyState
          title="No reports yet"
          description="When you report a lost or found belonging, it will appear here with match counts and status history."
          action={
            <Link href="/report/lost">
              <Button variant="primary">Report an Item</Button>
            </Link>
          }
        />
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden md:block">
            <TableWrapper>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Report ID</TableHead>
                    <TableHead>Item Name</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Submitted</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Matches</TableHead>
                    <TableHead>Updated</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {myReports.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell className="font-mono text-xs text-text-muted">{item.id}</TableCell>
                      <TableCell className="font-medium">{item.name}</TableCell>
                      <TableCell className="capitalize text-text-muted">{item.type}</TableCell>
                      <TableCell className="text-text-muted">{item.incidentDate}</TableCell>
                      <TableCell>
                        <StatusBadge status={item.status} />
                      </TableCell>
                      <TableCell>{matchCountFor(item.id)}</TableCell>
                      <TableCell className="text-text-muted">
                        {item.updatedAt.slice(0, 10)}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="inline-flex items-center gap-1">
                          <Link href={`/my-reports/${item.id}`}>
                            <Button variant="ghost" size="sm">
                              <Eye className="h-4 w-4" aria-hidden="true" />
                              Open
                            </Button>
                          </Link>
                          {item.status !== 'returned' && item.status !== 'expired' && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setWithdrawId(item.id)}
                            >
                              <Trash2 className="h-4 w-4 text-error" aria-hidden="true" />
                              Withdraw
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableWrapper>
          </div>

          {/* Mobile cards */}
          <div className="grid gap-3 md:hidden">
            {myReports.map((item) => (
              <Card key={item.id}>
                <CardContent className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs font-mono text-text-muted">{item.id}</p>
                      <h3 className="text-sm font-semibold text-text-main">{item.name}</h3>
                    </div>
                    <StatusBadge status={item.status} />
                  </div>
                  <div className="flex flex-wrap gap-3 text-xs text-text-muted">
                    <span className="capitalize">{item.type}</span>
                    <span>{item.incidentDate}</span>
                    <span>{matchCountFor(item.id)} matches</span>
                  </div>
                  <div className="flex gap-2">
                    <Link href={`/my-reports/${item.id}`} className="flex-1">
                      <Button variant="outline" size="sm" className="w-full">
                        Open
                      </Button>
                    </Link>
                    {item.status !== 'returned' && item.status !== 'expired' && (
                      <Button variant="ghost" size="sm" onClick={() => setWithdrawId(item.id)}>
                        Withdraw
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </>
      )}

      <ConfirmDialog
        open={Boolean(withdrawId)}
        onClose={() => setWithdrawId(null)}
        destructive
        title="Withdraw this report?"
        description="Withdrawing removes this item from active matching and discovery. You can submit a new report later if needed."
        confirmLabel="Withdraw Report"
        onConfirm={() => {
          if (withdrawId) {
            withdrawItem(withdrawId);
            pushToast({ title: 'Report withdrawn', description: withdrawId, tone: 'info' });
          }
        }}
      />
    </div>
  );
}
