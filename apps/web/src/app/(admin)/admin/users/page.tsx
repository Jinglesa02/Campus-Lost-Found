'use client';

import { useState } from 'react';
import { Search } from 'lucide-react';
import type { Profile, UserRole } from '@campus/types';
import { useDevStore } from '@/dev/dev-store';
import {
  Badge,
  Button,
  Drawer,
  Input,
  Select,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableWrapper,
  useToast,
} from '@/components/ui';

export default function AdminUsersPage() {
  const { users, updateUserRole } = useDevStore();
  const { pushToast } = useToast();
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<Profile | null>(null);

  const visible = users.filter((u) =>
    `${u.fullName} ${u.email} ${u.institutionalId ?? ''}`
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-text-main">Users</h1>
          <p className="mt-1 text-sm text-text-muted">Inspect campus accounts and manage roles.</p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-secondary"
            aria-hidden="true"
          />
          <Input
            placeholder="Search users..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      <TableWrapper>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Campus ID</TableHead>
              <TableHead>Role</TableHead>
              <TableHead className="text-right">Details</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {visible.map((u) => (
              <TableRow key={u.id}>
                <TableCell className="font-medium">{u.fullName}</TableCell>
                <TableCell className="text-text-muted">{u.email}</TableCell>
                <TableCell className="font-mono text-xs text-text-muted">
                  {u.institutionalId ?? '—'}
                </TableCell>
                <TableCell>
                  <Badge
                    tone={
                      u.role === 'super_admin'
                        ? 'primary'
                        : u.role === 'staff'
                          ? 'accent'
                          : 'neutral'
                    }
                  >
                    {u.role.replace(/_/g, ' ')}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <Button variant="ghost" size="sm" onClick={() => setSelected(u)}>
                    Manage
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableWrapper>

      <Drawer
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.fullName ?? 'User'}
        description={selected?.email}
      >
        {selected && (
          <div className="space-y-5">
            <div className="space-y-1 text-sm">
              <p className="text-xs font-semibold uppercase text-text-muted">Campus ID</p>
              <p>{selected.institutionalId ?? '—'}</p>
            </div>
            <div>
              <label htmlFor="role-sel" className="text-xs font-semibold uppercase text-text-muted">
                Assign Role (Admin only)
              </label>
              <Select
                id="role-sel"
                value={selected.role}
                onChange={(e) => {
                  const next = e.target.value as UserRole;
                  updateUserRole(selected.id, next);
                  setSelected({ ...selected, role: next });
                  pushToast({
                    title: `Role updated to ${next.replace(/_/g, ' ')}`,
                    tone: 'success',
                  });
                }}
                className="mt-1.5"
              >
                <option value="student">Student</option>
                <option value="staff">Staff</option>
                <option value="super_admin">Super Admin</option>
              </Select>
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
}
