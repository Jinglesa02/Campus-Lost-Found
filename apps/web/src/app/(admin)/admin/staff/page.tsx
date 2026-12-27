'use client';

import { STAFF_PERMISSION_KEYS } from '@campus/types';
import { useDevStore } from '@/dev/dev-store';
import { Badge, Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui';

export default function AdminStaffPage() {
  const { users } = useDevStore();
  const staffMembers = users.filter((u) => u.role === 'staff' || u.role === 'super_admin');

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-text-main">Staff &amp; Roles</h1>
        <p className="mt-1 text-sm text-text-muted">
          Granular staff permissions are enforced server-side and via PostgreSQL RLS (Phase 3).
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {staffMembers.map((member) => (
          <Card key={member.id}>
            <CardHeader>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <CardTitle>{member.fullName}</CardTitle>
                  <CardDescription>{member.email}</CardDescription>
                </div>
                <Badge tone={member.role === 'super_admin' ? 'primary' : 'accent'}>
                  {member.role.replace(/_/g, ' ')}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              {STAFF_PERMISSION_KEYS.map((perm) => (
                <Badge key={perm} tone="success">
                  {perm.replace(/^can_/, '').replace(/_/g, ' ')}
                </Badge>
              ))}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
