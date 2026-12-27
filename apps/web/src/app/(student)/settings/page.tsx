'use client';

import { useState } from 'react';
import { useDevStore } from '@/dev/dev-store';
import { useTheme, type ThemeMode } from '@/lib/theme-provider';
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  Label,
  Switch,
  Tabs,
  useToast,
} from '@/components/ui';

export default function SettingsPage() {
  const { notificationPrefs, updateNotificationPrefs } = useDevStore();
  const { mode, setMode } = useTheme();
  const { pushToast } = useToast();
  const [currentPass, setCurrentPass] = useState('');
  const [newPass, setNewPass] = useState('');

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-text-main">Settings</h1>
        <p className="mt-1 text-sm text-text-muted">
          Manage notification preferences, security, and appearance.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Notification Preferences</CardTitle>
          <CardDescription>
            Choose how you want to be notified about matches and claim updates.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <Switch
            id="pref-inapp"
            label="In-app notifications"
            description="Show unread alerts inside your campus notification centre."
            checked={notificationPrefs.inAppEnabled}
            onChange={(v) => {
              updateNotificationPrefs({ inAppEnabled: v });
              pushToast({ title: 'Preference updated', tone: 'success' });
            }}
          />
          <Switch
            id="pref-email"
            label="Email notifications"
            description="Receive important updates at your verified college email."
            checked={notificationPrefs.emailEnabled}
            onChange={(v) => {
              updateNotificationPrefs({ emailEnabled: v });
              pushToast({ title: 'Preference updated', tone: 'success' });
            }}
          />
          <Switch
            id="pref-push"
            label="Push notifications (Release 3)"
            description="Mobile push alerts arrive with the Expo app in Phase 6–7."
            checked={notificationPrefs.pushEnabled}
            disabled
            onChange={() => {}}
          />
          <div className="border-t border-border pt-4 space-y-4">
            <Switch
              id="pref-match"
              label="Potential match alerts"
              checked={notificationPrefs.matchAlerts}
              onChange={(v) => updateNotificationPrefs({ matchAlerts: v })}
            />
            <Switch
              id="pref-claim"
              label="Claim verification updates"
              checked={notificationPrefs.claimUpdates}
              onChange={(v) => updateNotificationPrefs({ claimUpdates: v })}
            />
            <Switch
              id="pref-expiry"
              label="Expiry reminders"
              checked={notificationPrefs.expiryReminders}
              onChange={(v) => updateNotificationPrefs({ expiryReminders: v })}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Change Password</CardTitle>
          <CardDescription>Password changes are wired to Supabase Auth in Phase 3.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="cur-pass">Current Password</Label>
              <Input
                id="cur-pass"
                type="password"
                value={currentPass}
                onChange={(e) => setCurrentPass(e.target.value)}
                className="mt-1.5"
              />
            </div>
            <div>
              <Label htmlFor="new-pass">New Password</Label>
              <Input
                id="new-pass"
                type="password"
                value={newPass}
                onChange={(e) => setNewPass(e.target.value)}
                className="mt-1.5"
              />
            </div>
          </div>
          <div className="flex justify-end">
            <Button
              variant="outline"
              onClick={() => {
                setCurrentPass('');
                setNewPass('');
                pushToast({ title: 'Password update previewed (wired in Phase 3)', tone: 'info' });
              }}
            >
              Update Password
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Appearance</CardTitle>
          <CardDescription>
            Choose your preferred semantic theme. Persisted automatically on this device.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs
            tabs={[
              { id: 'light', label: 'Light' },
              { id: 'dark', label: 'Dark' },
              { id: 'system', label: 'System' },
            ]}
            activeTab={mode}
            onChange={(next) => {
              setMode(next as ThemeMode);
              pushToast({ title: `Theme set to ${next}`, tone: 'success' });
            }}
          />
        </CardContent>
      </Card>
    </div>
  );
}
