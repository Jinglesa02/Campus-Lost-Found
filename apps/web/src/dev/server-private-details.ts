import 'server-only';
import type { ItemPrivateDetails } from '@campus/types';

/**
 * SERVER-ONLY STAFF VERIFICATION DETAILS (Isolated Demo Mode).
 * Never import this file from any Client Component (`'use client'`).
 * Returned strictly by GET /api/v1/staff/claims/[id] after verifying staff/admin role.
 */
export const DEV_PRIVATE_DETAILS_BY_ITEM_ID: Record<string, ItemPrivateDetails> = {
  'LF-2026-101': {
    id: 'priv-101',
    itemId: 'LF-2026-101',
    identifyingMarks: 'Tiny teal origami crane sticker inside the left earcup shell.',
    stickersOrScratches: 'Small diagonal scuff near the USB-C charging port.',
    engravingOrSerialSnippet: 'Last 4 of serial: 9K4M',
    hiddenContents: 'Coiled grey 3.5mm cable tucked into the mesh pouch.',
    additionalStaffNotes: 'Deposited at Central Library desk drawer #2.',
    createdAt: '2026-12-25T10:15:00Z',
    updatedAt: '2026-12-25T10:15:00Z',
  },
  'LF-2026-103': {
    id: 'priv-103',
    itemId: 'LF-2026-103',
    identifyingMarks: 'Brass compass charm clipped to the lower side strap.',
    stickersOrScratches: 'Initials "M.P." written in faded marker inside the top pocket flap.',
    engravingOrSerialSnippet: null,
    hiddenContents: 'Blue spiral planner and USB-C laptop charger inside main sleeve.',
    additionalStaffNotes: 'Stored on Shelf B4, Lost & Found Room.',
    createdAt: '2026-12-24T08:30:00Z',
    updatedAt: '2026-12-24T08:30:00Z',
  },
  'LF-2026-105': {
    id: 'priv-105',
    itemId: 'LF-2026-105',
    identifyingMarks: 'Metro smart card in rear slot with chipped top-right corner.',
    stickersOrScratches: 'Crease along the bottom edge of the billfold.',
    engravingOrSerialSnippet: null,
    hiddenContents: 'Two folded transit receipts from December 20.',
    additionalStaffNotes: 'Sealed in evidence envelope #E-224 inside Safe A.',
    createdAt: '2026-12-22T18:30:00Z',
    updatedAt: '2026-12-22T18:30:00Z',
  },
  'LF-2026-108': {
    id: 'priv-108',
    itemId: 'LF-2026-108',
    identifyingMarks: 'ID number ends in 079; blue campus lanyard attached.',
    stickersOrScratches: 'Small crack near lanyard punch hole.',
    engravingOrSerialSnippet: 'MG2025-***',
    hiddenContents: null,
    additionalStaffNotes: 'Stored inside locked ID tray #1.',
    createdAt: '2026-12-19T13:00:00Z',
    updatedAt: '2026-12-19T13:00:00Z',
  },
};
