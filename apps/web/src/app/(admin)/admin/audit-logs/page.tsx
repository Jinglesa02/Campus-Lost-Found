'use client';

import { useState } from 'react';
import { useDevStore } from '@/dev/dev-store';
import {
  Input,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableWrapper,
} from '@/components/ui';

export default function AdminAuditLogsPage() {
  const { auditLogs, users } = useDevStore();
  const [query, setQuery] = useState('');

  const filtered = auditLogs.filter((l) =>
    `${l.action} ${l.entityType} ${l.entityId ?? ''}`
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-text-main">Audit Logs</h1>
          <p className="mt-1 text-sm text-text-muted">
            Read-only history of sensitive actions and policy updates.
          </p>
        </div>
        <Input
          placeholder="Filter by action or entity..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="sm:w-72"
        />
      </div>

      <TableWrapper>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Timestamp</TableHead>
              <TableHead>Actor</TableHead>
              <TableHead>Action</TableHead>
              <TableHead>Entity</TableHead>
              <TableHead>Metadata</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((log) => {
              const actor = users.find((u) => u.id === log.actorId);
              return (
                <TableRow key={log.id}>
                  <TableCell className="text-xs text-text-muted whitespace-nowrap">
                    {log.createdAt.slice(0, 16).replace('T', ' ')}
                  </TableCell>
                  <TableCell>{actor?.fullName ?? 'System'}</TableCell>
                  <TableCell className="font-mono text-xs text-primary">{log.action}</TableCell>
                  <TableCell className="text-xs text-text-muted">
                    {log.entityType} ({log.entityId ?? '—'})
                  </TableCell>
                  <TableCell className="text-xs text-text-muted max-w-xs truncate">
                    {JSON.stringify(log.metadata)}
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
