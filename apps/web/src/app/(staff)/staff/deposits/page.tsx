'use client';

import { useDevStore } from '@/dev/dev-store';
import {
  Badge,
  Button,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableWrapper,
  useToast,
} from '@/components/ui';

export default function StaffDepositsPage() {
  const { deposits, items, updateDepositStatus } = useDevStore();
  const { pushToast } = useToast();

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-text-main">Physical Deposits</h1>
        <p className="mt-1 text-sm text-text-muted">
          Track custody of found items. Never assume an online found report has reached the desk.
        </p>
      </div>

      <TableWrapper>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Item</TableHead>
              <TableHead>Policy</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Storage Location</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {deposits.map((dep) => {
              const item = items.find((i) => i.id === dep.itemId);
              return (
                <TableRow key={dep.id}>
                  <TableCell>
                    <p className="font-medium text-text-main">{item?.name ?? dep.itemId}</p>
                    <p className="text-xs font-mono text-text-muted">{dep.itemId}</p>
                  </TableCell>
                  <TableCell>
                    <Badge tone={dep.required ? 'warning' : 'neutral'}>
                      {dep.required ? 'Mandatory' : 'Optional'}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge
                      tone={
                        dep.status === 'deposited'
                          ? 'success'
                          : dep.status === 'pending_deposit'
                            ? 'warning'
                            : 'neutral'
                      }
                    >
                      {dep.status.replace(/_/g, ' ')}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-text-muted">
                    {dep.storageLocation ?? 'Not deposited yet'}
                  </TableCell>
                  <TableCell className="text-right">
                    {dep.status === 'pending_deposit' && (
                      <Button
                        variant="accent"
                        size="sm"
                        onClick={() => {
                          updateDepositStatus(dep.id, 'deposited', 'Main Desk — Bin A3');
                          pushToast({ title: 'Marked as deposited', tone: 'success' });
                        }}
                      >
                        Mark Deposited
                      </Button>
                    )}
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
