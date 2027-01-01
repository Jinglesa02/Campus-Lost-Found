'use client';

/**
 * DEVELOPMENT-ONLY REACTIVE STORE (Phase 2).
 * DELETE THIS `src/dev/` FOLDER IN PHASE 3 WHEN TANSTACK QUERY + SUPABASE API IS WIRED.
 */

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { canClaimItem } from '@campus/shared';
import type {
  AbuseReport,
  AuditLogEntry,
  Category,
  Claim,
  ClaimStatus,
  ClaimVerificationLog,
  Department,
  DepositRecord,
  DepositStatus,
  InstitutionSettings,
  ItemMatch,
  ItemStatus,
  NotificationItem,
  NotificationPreference,
  Profile,
  PublicItemDTO,
  UserRole,
} from '@campus/types';
import {
  DEV_ABUSE_REPORTS,
  DEV_AUDIT_LOGS,
  DEV_CATEGORIES,
  DEV_CLAIM_LOGS,
  DEV_CLAIMS,
  DEV_DEPARTMENTS,
  DEV_DEPOSITS,
  DEV_MATCHES,
  DEV_NOTIFICATION_PREFS,
  DEV_NOTIFICATIONS,
  DEV_PUBLIC_ITEMS,
  DEV_SETTINGS,
  DEV_USER_BY_ROLE,
  DEV_USERS,
} from './seed-data';

interface CreateItemInput {
  type: 'lost' | 'found';
  name: string;
  categoryId: string;
  description: string;
  campus: string;
  building: string;
  customLocation?: string;
  locationDetails?: string;
  area?: string;
  incidentDate: string;
  approximateTime?: string;
  imageDataUrl?: string;
  imageName?: string;
}

interface DevStoreContextValue {
  role: UserRole;
  setRole: (role: UserRole) => void;
  currentUser: Profile;
  users: Profile[];
  departments: Department[];
  categories: Category[];
  items: PublicItemDTO[];
  matches: ItemMatch[];
  claims: Claim[];
  claimLogs: ClaimVerificationLog[];
  deposits: DepositRecord[];
  abuseReports: AbuseReport[];
  notifications: NotificationItem[];
  notificationPrefs: NotificationPreference;
  auditLogs: AuditLogEntry[];
  settings: InstitutionSettings;
  unreadCount: number;
  // Actions
  createItem: (input: CreateItemInput) => PublicItemDTO;
  withdrawItem: (itemId: string) => void;
  submitClaim: (itemId: string, ownershipProof: string, extraProof?: string) => Claim;
  respondClaimInfo: (claimId: string, message: string) => void;
  reviewClaim: (
    claimId: string,
    decision: 'request_info' | 'approve' | 'reject',
    note?: string,
  ) => void;
  completeHandover: (claimId: string, itemId: string, notes?: string) => string;
  updateDepositStatus: (depositId: string, status: DepositStatus, storageLocation?: string) => void;
  resolveAbuseReport: (reportId: string, status: AbuseReport['status'], notes: string) => void;
  submitAbuseReport: (itemId: string, reason: string, details?: string) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  updateNotificationPrefs: (patch: Partial<NotificationPreference>) => void;
  updateProfile: (
    patch: Partial<
      Pick<Profile, 'fullName' | 'departmentId' | 'institutionalId' | 'phone' | 'avatarUrl'>
    >,
  ) => void;
  updateSettings: (patch: Partial<InstitutionSettings>) => void;
  addDepartment: (name: string, code: string) => void;
  toggleCategoryDeposit: (categoryId: string) => void;
  updateUserRole: (userId: string, role: UserRole) => void;
}

const DevStoreContext = createContext<DevStoreContextValue | null>(null);

export function DevStoreProvider({ children }: { children: ReactNode }) {
  const [role, setRole] = useState<UserRole>('student');
  const [users, setUsers] = useState<Profile[]>(DEV_USERS);
  const [departments, setDepartments] = useState<Department[]>(DEV_DEPARTMENTS);
  const [categories, setCategories] = useState<Category[]>(DEV_CATEGORIES);
  const [items, setItems] = useState<PublicItemDTO[]>(DEV_PUBLIC_ITEMS);
  const [claims, setClaims] = useState<Claim[]>(DEV_CLAIMS);
  const [claimLogs, setClaimLogs] = useState<ClaimVerificationLog[]>(DEV_CLAIM_LOGS);
  const [deposits, setDeposits] = useState<DepositRecord[]>(DEV_DEPOSITS);
  const [abuseReports, setAbuseReports] = useState<AbuseReport[]>(DEV_ABUSE_REPORTS);
  const [notifications, setNotifications] = useState<NotificationItem[]>(DEV_NOTIFICATIONS);
  const [notificationPrefs, setNotificationPrefs] =
    useState<NotificationPreference>(DEV_NOTIFICATION_PREFS);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(DEV_AUDIT_LOGS);
  const [settings, setSettings] = useState<InstitutionSettings>(DEV_SETTINGS);

  const currentUser = useMemo(
    () => users.find((u) => u.id === DEV_USER_BY_ROLE[role].id) ?? DEV_USER_BY_ROLE[role],
    [users, role],
  );

  const appendAudit = useCallback(
    (action: string, entityType: string, entityId: string, metadata: Record<string, unknown>) => {
      setAuditLogs((prev) => [
        {
          id: `aud-${Date.now()}`,
          actorId: currentUser.id,
          action,
          entityType,
          entityId,
          metadata,
          createdAt: new Date().toISOString(),
        },
        ...prev,
      ]);
    },
    [currentUser.id],
  );

  const createItem = useCallback(
    (input: CreateItemInput): PublicItemDTO => {
      const cat = categories.find((c) => c.id === input.categoryId);
      const id = `LF-2026-${Math.floor(200 + Math.random() * 799)}`;
      const now = new Date().toISOString();
      const expiresAt = new Date(Date.now() + settings.itemExpiryDays * 86400000)
        .toISOString()
        .slice(0, 10);

      const resolvedSpecific =
        input.building === 'Custom Location'
          ? (input.customLocation?.trim() || 'Custom Location')
          : input.building.trim();
      const resolvedDetails = (input.locationDetails ?? input.area ?? '').trim();
      const breadcrumbParts = [input.campus.trim(), resolvedSpecific];
      if (resolvedDetails) breadcrumbParts.push(resolvedDetails);

      const newItem: PublicItemDTO = {
        id,
        type: input.type,
        name: input.name,
        description: input.description,
        categoryId: input.categoryId,
        categoryName: cat?.name ?? 'Other',
        locationId: `loc-${Date.now()}`,
        locationName: resolvedDetails ? `${resolvedSpecific} — ${resolvedDetails}` : resolvedSpecific,
        locationBreadcrumb: breadcrumbParts.join(' / '),
        campus: input.campus.trim(),
        specificLocation: resolvedSpecific,
        locationDetails: resolvedDetails || null,
        incidentDate: input.incidentDate,
        approximateTime: input.approximateTime || null,
        status: input.type === 'found' ? 'found' : 'lost',
        depositStatus:
          input.type === 'found' && cat?.requiresDeposit ? 'pending_deposit' : 'not_required',
        expiresAt,
        images: input.imageDataUrl
          ? [
              {
                id: `img-${Date.now()}`,
                itemId: id,
                storagePath: `dev/${id}.jpg`,
                publicUrl: input.imageDataUrl,
                altText: input.name,
                sortOrder: 0,
                createdAt: now,
              },
            ]
          : [],
        reporterDisplayName: input.type === 'found' ? 'Campus Member' : currentUser.fullName,
        isOwner: true,
        createdAt: now,
        updatedAt: now,
      };

      setItems((prev) => [newItem, ...prev]);
      setNotifications((prev) => [
        {
          id: `notif-${Date.now()}`,
          userId: currentUser.id,
          event: 'report_submitted',
          channel: 'in_app',
          title: `${input.type === 'found' ? 'Found' : 'Lost'} report submitted`,
          body: `Your report "${input.name}" (${id}) is now active.`,
          actionUrl: `/my-reports/${id}`,
          readAt: null,
          idempotencyKey: `dev-${id}`,
          createdAt: now,
        },
        ...prev,
      ]);
      return newItem;
    },
    [categories, currentUser.fullName, currentUser.id, settings.itemExpiryDays],
  );

  const withdrawItem = useCallback((itemId: string) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === itemId
          ? { ...item, status: 'expired' as ItemStatus, updatedAt: new Date().toISOString() }
          : item,
      ),
    );
  }, []);

  const submitClaim = useCallback(
    (itemId: string, ownershipProof: string, extraProof?: string): Claim => {
      const target = items.find((i) => i.id === itemId);
      if (!target) {
        throw new Error('Item not found.');
      }
      const check = canClaimItem(target);
      if (!check.allowed) {
        throw new Error(check.reason ?? 'This item cannot be claimed.');
      }
      const now = new Date().toISOString();
      const newClaim: Claim = {
        id: `CLM-2026-${Math.floor(10 + Math.random() * 89)}`,
        itemId,
        claimantId: currentUser.id,
        status: 'pending',
        ownershipProof,
        additionalInfo: extraProof || null,
        reviewerId: null,
        rejectionReason: null,
        reviewedAt: null,
        createdAt: now,
        updatedAt: now,
        deletedAt: null,
      };
      setClaims((prev) => [newClaim, ...prev]);
      setClaimLogs((prev) => [
        ...prev,
        {
          id: `log-${Date.now()}`,
          claimId: newClaim.id,
          actorId: currentUser.id,
          action: 'submitted',
          note: 'Claim submitted with ownership proof.',
          createdAt: now,
        },
      ]);
      setItems((prev) =>
        prev.map((item) =>
          item.id === itemId ? { ...item, status: 'claim_requested', updatedAt: now } : item,
        ),
      );
      return newClaim;
    },
    [currentUser.id, items],
  );

  const respondClaimInfo = useCallback(
    (claimId: string, message: string) => {
      const now = new Date().toISOString();
      setClaims((prev) =>
        prev.map((c) =>
          c.id === claimId
            ? {
                ...c,
                status: 'pending',
                additionalInfo: message,
                updatedAt: now,
              }
            : c,
        ),
      );
      setClaimLogs((prev) => [
        ...prev,
        {
          id: `log-${Date.now()}`,
          claimId,
          actorId: currentUser.id,
          action: 'info_provided',
          note: message,
          createdAt: now,
        },
      ]);
    },
    [currentUser.id],
  );

  const reviewClaim = useCallback(
    (claimId: string, decision: 'request_info' | 'approve' | 'reject', note?: string) => {
      const now = new Date().toISOString();
      const nextClaimStatus: ClaimStatus =
        decision === 'approve'
          ? 'ready_for_collection'
          : decision === 'reject'
            ? 'rejected'
            : 'more_info_requested';

      setClaims((prev) =>
        prev.map((c) => {
          if (c.id !== claimId) return c;
          return {
            ...c,
            status: nextClaimStatus,
            reviewerId: currentUser.id,
            rejectionReason: decision === 'reject' ? (note ?? 'Proof did not match') : null,
            reviewedAt: now,
            updatedAt: now,
          };
        }),
      );

      setClaimLogs((prev) => [
        ...prev,
        {
          id: `log-${Date.now()}`,
          claimId,
          actorId: currentUser.id,
          action:
            decision === 'approve'
              ? 'approved'
              : decision === 'reject'
                ? 'rejected'
                : 'info_requested',
          note: note ?? null,
          createdAt: now,
        },
      ]);

      const targetClaim = claims.find((c) => c.id === claimId);
      if (targetClaim) {
        const nextItemStatus: ItemStatus =
          decision === 'approve'
            ? 'ready_for_collection'
            : decision === 'reject'
              ? 'found'
              : 'claim_requested';
        setItems((prev) =>
          prev.map((item) =>
            item.id === targetClaim.itemId
              ? { ...item, status: nextItemStatus, updatedAt: now }
              : item,
          ),
        );
      }

      appendAudit(`claim.${decision}`, 'claim', claimId, { note: note ?? '' });
    },
    [appendAudit, claims, currentUser.id],
  );

  const completeHandover = useCallback(
    (claimId: string, itemId: string, notes?: string): string => {
      const now = new Date().toISOString();
      const receiptRef = `RCP-2026-${Math.floor(1000 + Math.random() * 8999)}`;
      setClaims((prev) =>
        prev.map((c) => (c.id === claimId ? { ...c, status: 'returned', updatedAt: now } : c)),
      );
      setItems((prev) =>
        prev.map((i) =>
          i.id === itemId
            ? { ...i, status: 'returned', depositStatus: 'returned_to_owner', updatedAt: now }
            : i,
        ),
      );
      setClaimLogs((prev) => [
        ...prev,
        {
          id: `log-${Date.now()}`,
          claimId,
          actorId: currentUser.id,
          action: 'handover',
          note: notes || `Handover completed. Receipt ${receiptRef}.`,
          createdAt: now,
        },
      ]);
      appendAudit('handover.completed', 'handover', receiptRef, { itemId, claimId });
      return receiptRef;
    },
    [appendAudit, currentUser.id],
  );

  const updateDepositStatus = useCallback(
    (depositId: string, status: DepositStatus, storageLocation?: string) => {
      const now = new Date().toISOString();
      setDeposits((prev) =>
        prev.map((d) =>
          d.id === depositId
            ? {
                ...d,
                status,
                storageLocation: storageLocation ?? d.storageLocation,
                receivedByStaffId: currentUser.id,
                receivedAt: d.receivedAt ?? now,
                updatedAt: now,
              }
            : d,
        ),
      );
      appendAudit('deposit.updated', 'deposit', depositId, { status });
    },
    [appendAudit, currentUser.id],
  );

  const submitAbuseReport = useCallback(
    (itemId: string, reason: string, details?: string) => {
      const now = new Date().toISOString();
      setAbuseReports((prev) => [
        {
          id: `mod-${Date.now()}`,
          itemId,
          reporterId: currentUser.id,
          reason,
          details: details || null,
          status: 'open',
          resolvedByStaffId: null,
          resolutionNotes: null,
          resolvedAt: null,
          createdAt: now,
          updatedAt: now,
        },
        ...prev,
      ]);
    },
    [currentUser.id],
  );

  const resolveAbuseReport = useCallback(
    (reportId: string, status: AbuseReport['status'], notes: string) => {
      const now = new Date().toISOString();
      setAbuseReports((prev) =>
        prev.map((r) =>
          r.id === reportId
            ? {
                ...r,
                status,
                resolvedByStaffId: currentUser.id,
                resolutionNotes: notes,
                resolvedAt: now,
                updatedAt: now,
              }
            : r,
        ),
      );
      appendAudit('moderation.updated', 'abuse_report', reportId, { status, notes });
    },
    [appendAudit, currentUser.id],
  );

  const markNotificationRead = useCallback((id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, readAt: n.readAt ?? new Date().toISOString() } : n)),
    );
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    const now = new Date().toISOString();
    setNotifications((prev) => prev.map((n) => ({ ...n, readAt: n.readAt ?? now })));
  }, []);

  const updateNotificationPrefs = useCallback((patch: Partial<NotificationPreference>) => {
    setNotificationPrefs((prev) => ({ ...prev, ...patch, updatedAt: new Date().toISOString() }));
  }, []);

  const updateProfile = useCallback(
    (
      patch: Partial<
        Pick<Profile, 'fullName' | 'departmentId' | 'institutionalId' | 'phone' | 'avatarUrl'>
      >,
    ) => {
      setUsers((prev) =>
        prev.map((u) =>
          u.id === currentUser.id ? { ...u, ...patch, updatedAt: new Date().toISOString() } : u,
        ),
      );
    },
    [currentUser.id],
  );

  const updateSettings = useCallback(
    (patch: Partial<InstitutionSettings>) => {
      setSettings((prev) => ({ ...prev, ...patch, updatedAt: new Date().toISOString() }));
      appendAudit('settings.updated', 'institution_settings', 'default', {
        keys: Object.keys(patch),
      });
    },
    [appendAudit],
  );

  const addDepartment = useCallback((name: string, code: string) => {
    const now = new Date().toISOString();
    setDepartments((prev) => [
      ...prev,
      {
        id: `dept-${Date.now()}`,
        name,
        code: code.toUpperCase(),
        isActive: true,
        createdAt: now,
        updatedAt: now,
        deletedAt: null,
      },
    ]);
  }, []);

  const toggleCategoryDeposit = useCallback((categoryId: string) => {
    setCategories((prev) =>
      prev.map((c) => (c.id === categoryId ? { ...c, requiresDeposit: !c.requiresDeposit } : c)),
    );
  }, []);

  const updateUserRole = useCallback(
    (userId: string, nextRole: UserRole) => {
      setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, role: nextRole } : u)));
      appendAudit('user.role_changed', 'profile', userId, { nextRole });
    },
    [appendAudit],
  );

  const unreadCount = useMemo(() => notifications.filter((n) => !n.readAt).length, [notifications]);

  const value: DevStoreContextValue = {
    role,
    setRole,
    currentUser,
    users,
    departments,
    categories,
    items,
    matches: DEV_MATCHES,
    claims,
    claimLogs,
    deposits,
    abuseReports,
    notifications,
    notificationPrefs,
    auditLogs,
    settings,
    unreadCount,
    createItem,
    withdrawItem,
    submitClaim,
    respondClaimInfo,
    reviewClaim,
    completeHandover,
    updateDepositStatus,
    resolveAbuseReport,
    submitAbuseReport,
    markNotificationRead,
    markAllNotificationsRead,
    updateNotificationPrefs,
    updateProfile,
    updateSettings,
    addDepartment,
    toggleCategoryDeposit,
    updateUserRole,
  };

  return <DevStoreContext.Provider value={value}>{children}</DevStoreContext.Provider>;
}

export function useDevStore() {
  const ctx = useContext(DevStoreContext);
  if (!ctx) {
    throw new Error('useDevStore must be used inside DevStoreProvider');
  }
  return ctx;
}
