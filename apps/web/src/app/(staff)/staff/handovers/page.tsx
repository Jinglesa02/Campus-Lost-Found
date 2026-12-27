'use client';

import { useState } from 'react';
import { CheckCircle2, Printer } from 'lucide-react';
import { useDevStore } from '@/dev/dev-store';
import {
  Alert,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Checkbox,
  Label,
  Textarea,
  useToast,
} from '@/components/ui';

export default function StaffHandoversPage() {
  const { claims, items, users, completeHandover } = useDevStore();
  const { pushToast } = useToast();
  const [checkedId, setCheckedId] = useState(false);
  const [checkedDesc, setCheckedDesc] = useState(false);
  const [notes, setNotes] = useState('');
  const [receiptRef, setReceiptRef] = useState<string | null>(null);

  const readyClaims = claims.filter(
    (c) => c.status === 'ready_for_collection' || c.status === 'approved',
  );
  const active = readyClaims[0];
  const item = active ? items.find((i) => i.id === active.itemId) : undefined;
  const collector = active ? users.find((u) => u.id === active.claimantId) : undefined;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-text-main">
          Handovers &amp; Receipts
        </h1>
        <p className="mt-1 text-sm text-text-muted">
          Always verify physical institutional ID before completing a handover. Receipts never
          include hidden details.
        </p>
      </div>

      {receiptRef && (
        <Alert tone="success" title={`Handover completed — Receipt ${receiptRef}`}>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <span>The claim and item status have been updated to Returned.</span>
            <Button variant="outline" size="sm" onClick={() => window.print()}>
              <Printer className="h-4 w-4" aria-hidden="true" />
              Print Receipt
            </Button>
          </div>
        </Alert>
      )}

      {!active ? (
        <Card>
          <CardContent className="py-10 text-center text-sm text-text-muted">
            No approved claims waiting for pickup right now.
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Complete Handover: {item?.name ?? active.itemId}</CardTitle>
            <CardDescription>
              Claim {active.id} · Collector: {collector?.fullName ?? 'Student'} (
              {collector?.institutionalId})
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3 rounded-[var(--radius-md)] border border-border p-4">
              <Checkbox
                id="chk-id"
                checked={checkedId}
                onChange={(e) => setCheckedId(e.target.checked)}
                label="Verified valid physical campus photo ID matching the claimant account."
              />
              <Checkbox
                id="chk-desc"
                checked={checkedDesc}
                onChange={(e) => setCheckedDesc(e.target.checked)}
                label="Confirmed physical item condition and handoff with the collector."
              />
            </div>

            <div>
              <Label htmlFor="handover-notes">Handover Notes (optional)</Label>
              <Textarea
                id="handover-notes"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Collected at Student Union Room 102 desk."
                className="mt-1.5"
              />
            </div>

            <Button
              variant="primary"
              disabled={!checkedId || !checkedDesc}
              onClick={() => {
                const ref = completeHandover(active.id, active.itemId, notes);
                setReceiptRef(ref);
                setCheckedId(false);
                setCheckedDesc(false);
                setNotes('');
                pushToast({ title: `Handover recorded (${ref})`, tone: 'success' });
              }}
            >
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              Confirm Handover &amp; Generate Receipt
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
