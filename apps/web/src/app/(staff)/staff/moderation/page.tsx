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

export default function StaffModerationPage() {
  const { abuseReports, items, resolveAbuseReport } = useDevStore();
  const { pushToast } = useToast();

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-text-main">Moderation Queue</h1>
        <p className="mt-1 text-sm text-text-muted">
          Review flagged or suspicious campus listings.
        </p>
      </div>

      <TableWrapper>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Report</TableHead>
              <TableHead>Listing</TableHead>
              <TableHead>Reason</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {abuseReports.map((rep) => {
              const item = items.find((i) => i.id === rep.itemId);
              return (
                <TableRow key={rep.id}>
                  <TableCell>
                    <p className="font-mono text-xs text-text-muted">{rep.id}</p>
                    <p className="text-xs text-text-muted mt-0.5 max-w-xs truncate">
                      {rep.details ?? '—'}
                    </p>
                  </TableCell>
                  <TableCell className="font-medium">{item?.name ?? rep.itemId}</TableCell>
                  <TableCell className="capitalize text-text-muted">
                    {rep.reason.replace(/_/g, ' ')}
                  </TableCell>
                  <TableCell>
                    <Badge
                      tone={
                        rep.status === 'resolved'
                          ? 'success'
                          : rep.status === 'dismissed'
                            ? 'neutral'
                            : 'warning'
                      }
                    >
                      {rep.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="inline-flex gap-1.5">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          resolveAbuseReport(rep.id, 'dismissed', 'Reviewed and dismissed.');
                          pushToast({ title: 'Report dismissed', tone: 'info' });
                        }}
                      >
                        Dismiss
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          resolveAbuseReport(rep.id, 'resolved', 'Listing reviewed and actioned.');
                          pushToast({ title: 'Report marked resolved', tone: 'success' });
                        }}
                      >
                        Resolve
                      </Button>
                    </div>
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
