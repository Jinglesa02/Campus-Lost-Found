'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { adminSettingsSchema, type AdminSettingsValues } from '@campus/validation';
import { useDevStore } from '@/dev/dev-store';
import {
  Alert,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  Label,
  useToast,
} from '@/components/ui';

export default function AdminSettingsPage() {
  const { settings, updateSettings } = useDevStore();
  const { pushToast } = useToast();

  const form = useForm<AdminSettingsValues>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(adminSettingsSchema) as any,
    defaultValues: {
      institutionName: settings.institutionName,
      allowedEmailDomains: settings.allowedEmailDomains.join(', '),
      itemExpiryDays: settings.itemExpiryDays,
      expiryReminderDaysBefore: settings.expiryReminderDaysBefore,
      unclaimedRetentionDays: settings.unclaimedRetentionDays,
      weightCategory: settings.matchingWeights.category,
      weightName: settings.matchingWeights.name,
      weightLocation: settings.matchingWeights.location,
      weightDate: settings.matchingWeights.date,
      weightDescription: settings.matchingWeights.description,
      thresholdHigh: settings.matchingThresholds.high,
      thresholdPossible: settings.matchingThresholds.possible,
    },
  });

  const weightTotal =
    Number(form.watch('weightCategory') || 0) +
    Number(form.watch('weightName') || 0) +
    Number(form.watch('weightLocation') || 0) +
    Number(form.watch('weightDate') || 0) +
    Number(form.watch('weightDescription') || 0);

  const onSubmit = (values: AdminSettingsValues) => {
    updateSettings({
      institutionName: values.institutionName,
      allowedEmailDomains: values.allowedEmailDomains
        .split(',')
        .map((d) => d.trim().toLowerCase())
        .filter(Boolean),
      itemExpiryDays: values.itemExpiryDays,
      expiryReminderDaysBefore: values.expiryReminderDaysBefore,
      unclaimedRetentionDays: values.unclaimedRetentionDays,
      matchingWeights: {
        category: values.weightCategory,
        name: values.weightName,
        location: values.weightLocation,
        date: values.weightDate,
        description: values.weightDescription,
      },
      matchingThresholds: {
        high: values.thresholdHigh,
        possible: values.thresholdPossible,
      },
    });
    pushToast({ title: 'Platform settings updated', tone: 'success' });
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="mx-auto max-w-4xl space-y-6" noValidate>
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-text-main">Platform Settings</h1>
        <p className="mt-1 text-sm text-text-muted">
          Configure allowed domains, expiry policies, and rule-based matching weights.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Institution &amp; Lifecycle</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Label htmlFor="set-name" required>
              Institution Name
            </Label>
            <Input id="set-name" className="mt-1.5" {...form.register('institutionName')} />
          </div>
          <div className="sm:col-span-2">
            <Label htmlFor="set-domains" required>
              Allowed Email Domains (comma-separated)
            </Label>
            <Input id="set-domains" className="mt-1.5" {...form.register('allowedEmailDomains')} />
          </div>
          <div>
            <Label htmlFor="set-expiry">Auto-Expiry Duration (days)</Label>
            <Input
              id="set-expiry"
              type="number"
              className="mt-1.5"
              {...form.register('itemExpiryDays')}
            />
          </div>
          <div>
            <Label htmlFor="set-rem">Expiry Reminder Before (days)</Label>
            <Input
              id="set-rem"
              type="number"
              className="mt-1.5"
              {...form.register('expiryReminderDaysBefore')}
            />
          </div>
          <div>
            <Label htmlFor="set-ret">Unclaimed Retention (days)</Label>
            <Input
              id="set-ret"
              type="number"
              className="mt-1.5"
              {...form.register('unclaimedRetentionDays')}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Matching Engine Weights &amp; Thresholds</CardTitle>
          <CardDescription>
            Weights must sum to exactly 100%. Current total: <strong>{weightTotal}%</strong>
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {weightTotal !== 100 && (
            <Alert tone="error">
              Matching weights currently sum to {weightTotal}%. Adjust them to total 100%.
            </Alert>
          )}
          <div className="grid gap-4 grid-cols-2 sm:grid-cols-5">
            <div>
              <Label htmlFor="w-cat">Category %</Label>
              <Input
                id="w-cat"
                type="number"
                className="mt-1.5"
                {...form.register('weightCategory')}
              />
            </div>
            <div>
              <Label htmlFor="w-name">Name %</Label>
              <Input
                id="w-name"
                type="number"
                className="mt-1.5"
                {...form.register('weightName')}
              />
            </div>
            <div>
              <Label htmlFor="w-loc">Location %</Label>
              <Input
                id="w-loc"
                type="number"
                className="mt-1.5"
                {...form.register('weightLocation')}
              />
            </div>
            <div>
              <Label htmlFor="w-date">Date %</Label>
              <Input
                id="w-date"
                type="number"
                className="mt-1.5"
                {...form.register('weightDate')}
              />
            </div>
            <div>
              <Label htmlFor="w-desc">Description %</Label>
              <Input
                id="w-desc"
                type="number"
                className="mt-1.5"
                {...form.register('weightDescription')}
              />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 pt-2">
            <div>
              <Label htmlFor="th-high">High Match Threshold (%)</Label>
              <Input
                id="th-high"
                type="number"
                className="mt-1.5"
                {...form.register('thresholdHigh')}
              />
            </div>
            <div>
              <Label htmlFor="th-pos">Possible Match Threshold (%)</Label>
              <Input
                id="th-pos"
                type="number"
                className="mt-1.5"
                {...form.register('thresholdPossible')}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button type="submit" variant="primary" disabled={weightTotal !== 100}>
          Save Settings
        </Button>
      </div>
    </form>
  );
}
