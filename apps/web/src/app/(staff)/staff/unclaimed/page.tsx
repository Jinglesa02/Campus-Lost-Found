'use client';

import { useDevStore } from '@/dev/dev-store';
import {
  Badge,
  Button,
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

export default function StaffUnclaimedPage() {
  const { items } = useDevStore();
  const { pushToast } = useToast();

  const unclaimed = items.filter(
    (i) =>
      i.status === 'expired' ||
      i.depositStatus === 'transferred_central' ||
      i.incidentDate < '2026-12-01',
  );

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-text-main">Unclaimed Items</h1>
        <p className="mt-1 text-sm text-text-muted">
          Monitor aged inventory, transfer items to central storage, and log final disposition.
        </p>
      </div>

      <TableWrapper>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Item</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Date Logged</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Custody</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {unclaimed.map((item) => (
              <TableRow key={item.id}>
                <TableCell className="font-medium">{item.name}</TableCell>
                <TableCell>{item.categoryName}</TableCell>
                <TableCell className="text-text-muted">{item.incidentDate}</TableCell>
                <TableCell>
                  <StatusBadge status={item.status} />
                </TableCell>
                <TableCell>
                  <Badge tone="neutral">{item.depositStatus.replace(/_/g, ' ')}</Badge>
                </TableCell>
                <TableCell className="text-right">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      pushToast({ title: 'Transfer previewed (live DB in Phase 5)', tone: 'info' })
                    }
                  >
                    Record Transfer
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableWrapper>
    </div>
  );
}
