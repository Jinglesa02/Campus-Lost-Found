/**
 * Centralized site identity and contact configuration.
 * Update these values once the final product name and real campus desk contact details are confirmed.
 */
export const SITE_CONFIG = {
  /** Confirmed product name */
  name: 'Campus Lost & Found',
  /** Used in absolute Open Graph / Twitter metadata URLs */
  siteUrl: process.env.NEXT_PUBLIC_APP_URL || 'https://campus-lost-found-live.vercel.app',
  description:
    'Report, discover, and recover lost campus belongings with rule-based matching and staff-verified handovers.',
  /** Kept as existing placeholder contact details for now per user instruction */
  contact: {
    deskLocation: 'Student Union, Room 102',
    hours: 'Mon–Fri, 9:00 AM – 5:30 PM',
    email: 'lostandfound@campus.edu',
    isPlaceholder: true,
  },
} as const;
