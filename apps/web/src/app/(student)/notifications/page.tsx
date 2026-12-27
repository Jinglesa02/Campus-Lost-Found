'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Bell, CheckCheck } from 'lucide-react';
import { useDevStore } from '@/dev/dev-store';
import { Button, Card, CardContent, EmptyState, Tabs, useToast } from '@/components/ui';

export default function NotificationsPage() {
  const { notifications, unreadCount, markNotificationRead, markAllNotificationsRead } =
    useDevStore();
  const { pushToast } = useToast();
  const [filter, setFilter] = useState('all');

  const visible = notifications.filter((n) => {
    if (filter === 'unread') return !n.readAt;
    if (filter === 'matches') return n.event === 'potential_match';
    if (filter === 'claims')
      return (
        n.event.includes('claim') || n.event.includes('handover') || n.event.includes('collection')
      );
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-text-main">Notifications</h1>
          <p className="mt-1 text-sm text-text-muted">
            {unreadCount > 0 ? `${unreadCount} unread alerts` : 'You are all caught up.'}
          </p>
        </div>
        {unreadCount > 0 && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              markAllNotificationsRead();
              pushToast({ title: 'All notifications marked read', tone: 'success' });
            }}
          >
            <CheckCheck className="h-4 w-4" aria-hidden="true" />
            Mark all as read
          </Button>
        )}
      </div>

      <Tabs
        tabs={[
          { id: 'all', label: 'All', count: notifications.length },
          { id: 'unread', label: 'Unread', count: unreadCount },
          { id: 'matches', label: 'Matches' },
          { id: 'claims', label: 'Claims & Handovers' },
        ]}
        activeTab={filter}
        onChange={setFilter}
      />

      {visible.length === 0 ? (
        <EmptyState
          title="No notifications in this view"
          description="Updates about matches, claims, and reminders will appear here."
        />
      ) : (
        <div className="space-y-3">
          {visible.map((notif) => {
            const unread = !notif.readAt;
            return (
              <Card
                key={notif.id}
                className={unread ? 'border-accent/45 bg-accent-soft/20' : undefined}
              >
                <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-3">
                    <span
                      className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                        unread ? 'bg-accent text-white' : 'bg-surface-subtle text-secondary'
                      }`}
                    >
                      <Bell className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-text-main">{notif.title}</p>
                      <p className="mt-0.5 text-sm text-text-muted">{notif.body}</p>
                      <p className="mt-1 text-xs text-text-muted">{notif.createdAt.slice(0, 10)}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {notif.actionUrl && (
                      <Link href={notif.actionUrl}>
                        <Button variant="outline" size="sm">
                          Open
                        </Button>
                      </Link>
                    )}
                    {unread && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => markNotificationRead(notif.id)}
                      >
                        Mark read
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
