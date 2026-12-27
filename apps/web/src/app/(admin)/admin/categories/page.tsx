'use client';

import { useDevStore } from '@/dev/dev-store';
import {
  Switch,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableWrapper,
  useToast,
} from '@/components/ui';

export default function AdminCategoriesPage() {
  const { categories, toggleCategoryDeposit } = useDevStore();
  const { pushToast } = useToast();

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-text-main">Categories</h1>
        <p className="mt-1 text-sm text-text-muted">
          Configure which item categories require mandatory physical deposit at the desk.
        </p>
      </div>

      <TableWrapper>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Category</TableHead>
              <TableHead>Slug</TableHead>
              <TableHead>Mandatory Physical Deposit</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {categories.map((c) => (
              <TableRow key={c.id}>
                <TableCell className="font-medium">{c.name}</TableCell>
                <TableCell className="font-mono text-xs text-text-muted">{c.slug}</TableCell>
                <TableCell>
                  <Switch
                    id={`dep-${c.id}`}
                    label={c.requiresDeposit ? 'Required' : 'Optional'}
                    checked={c.requiresDeposit}
                    onChange={() => {
                      toggleCategoryDeposit(c.id);
                      pushToast({ title: `Updated deposit policy for ${c.name}`, tone: 'success' });
                    }}
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableWrapper>
    </div>
  );
}
