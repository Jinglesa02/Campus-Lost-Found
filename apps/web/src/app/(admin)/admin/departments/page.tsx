'use client';

import { useState } from 'react';
import { Plus } from 'lucide-react';
import { useDevStore } from '@/dev/dev-store';
import {
  Button,
  Dialog,
  Input,
  Label,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableWrapper,
  useToast,
} from '@/components/ui';

export default function AdminDepartmentsPage() {
  const { departments, addDepartment } = useDevStore();
  const { pushToast } = useToast();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [code, setCode] = useState('');

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-text-main">Departments</h1>
          <p className="mt-1 text-sm text-text-muted">
            Manage academic and operational departments.
          </p>
        </div>
        <Button variant="primary" size="sm" onClick={() => setOpen(true)}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add Department
        </Button>
      </div>

      <TableWrapper>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Code</TableHead>
              <TableHead>Department Name</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {departments.map((d) => (
              <TableRow key={d.id}>
                <TableCell className="font-mono text-xs">{d.code}</TableCell>
                <TableCell className="font-medium">{d.name}</TableCell>
                <TableCell className="text-success-text text-xs font-medium">
                  {d.isActive ? 'Active' : 'Inactive'}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableWrapper>

      <Dialog open={open} onClose={() => setOpen(false)} title="Add Department">
        <div className="space-y-4">
          <div>
            <Label htmlFor="dept-name" required>
              Department Name
            </Label>
            <Input
              id="dept-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1.5"
              placeholder="e.g. Civil Engineering"
            />
          </div>
          <div>
            <Label htmlFor="dept-code" required>
              Code
            </Label>
            <Input
              id="dept-code"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="mt-1.5"
              placeholder="e.g. CIV"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              disabled={name.trim().length < 2 || code.trim().length < 2}
              onClick={() => {
                addDepartment(name.trim(), code.trim());
                setName('');
                setCode('');
                setOpen(false);
                pushToast({ title: 'Department added', tone: 'success' });
              }}
            >
              Save
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
