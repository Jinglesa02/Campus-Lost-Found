import { z } from 'zod';
import { createAllowedDomainEmailSchema, isoDateSchema, safeEmailSchema } from './common';

export const loginSchema = z.object({
  email: safeEmailSchema,
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export type LoginFormValues = z.infer<typeof loginSchema>;

export function createRegisterSchema(allowedDomains: readonly string[]) {
  return z
    .object({
      fullName: z
        .string()
        .trim()
        .min(2, 'Enter your full name')
        .max(80, 'Name must be 80 characters or fewer'),
      email: createAllowedDomainEmailSchema(allowedDomains),
      studentId: z
        .string()
        .trim()
        .min(4, 'Enter a valid campus ID')
        .max(32, 'Campus ID is too long'),
      departmentId: z.string().min(1, 'Select your department'),
      password: z
        .string()
        .min(8, 'Password must be at least 8 characters')
        .regex(/[A-Z]/, 'Include at least one uppercase letter')
        .regex(/[0-9]/, 'Include at least one number'),
      confirmPassword: z.string().min(1, 'Confirm your password'),
      acceptTerms: z.boolean().refine((val) => val === true, {
        message: 'You must agree to the campus guidelines to continue',
      }),
    })
    .refine((data) => data.password === data.confirmPassword, {
      message: 'Passwords do not match',
      path: ['confirmPassword'],
    });
}

export type RegisterFormValues = z.infer<ReturnType<typeof createRegisterSchema>>;

export const otpSchema = z.object({
  code: z.string().regex(/^\d{6}$/, 'Enter the 6-digit verification code'),
});

export type OtpFormValues = z.infer<typeof otpSchema>;

export const forgotPasswordSchema = z.object({
  email: safeEmailSchema,
});

export type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>;

export const resetPasswordSchema = z
  .object({
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/[A-Z]/, 'Include at least one uppercase letter')
      .regex(/[0-9]/, 'Include at least one number'),
    confirmPassword: z.string().min(1, 'Confirm your new password'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>;

function isNotFutureDate(value: string): boolean {
  const today = new Date();
  const todayIso = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(
    today.getDate(),
  ).padStart(2, '0')}`;
  return value <= todayIso;
}

const baseReportItemSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, 'Provide a clear item name (at least 3 characters)')
    .max(80, 'Keep the title under 80 characters'),
  categoryId: z.string().min(1, 'Select a category'),
  description: z
    .string()
    .trim()
    .min(10, 'Add a brief public description (at least 10 characters)')
    .max(1000, 'Description must be 1000 characters or fewer'),
  campus: z.string().trim().min(1, 'Select a campus'),
  building: z.string().trim().min(1, 'Select a specific location'),
  customLocation: z.string().trim().max(100).optional(),
  area: z.string().trim().max(160).optional().default(''),
  locationDetails: z.string().trim().max(160).optional(),
  incidentDate: isoDateSchema.refine(isNotFutureDate, {
    message: 'Date cannot be in the future',
  }),
  approximateTime: z.string().max(40).optional(),
  additionalInfo: z.string().max(500).optional(),
  imageDataUrl: z.string().optional(),
  imageName: z.string().optional(),
});

function validateFlexibleLocation(
  data: { building: string; customLocation?: string; area?: string; locationDetails?: string },
  ctx: z.RefinementCtx,
) {
  if (data.building === 'Custom Location') {
    const custom = (data.customLocation ?? '').trim();
    if (custom.length < 2) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['customLocation'],
        message: 'Enter the custom location (at least 2 characters)',
      });
    }
  } else {
    const details = (data.locationDetails ?? data.area ?? '').trim();
    if (details.length > 0 && details.length < 2) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['locationDetails'],
        message: 'Location details must be at least 2 characters',
      });
    }
  }
}

const reportLostObjectSchema = baseReportItemSchema.extend({
  type: z.literal('lost'),
});

const reportFoundObjectSchema = baseReportItemSchema.extend({
  type: z.literal('found'),
  privateIdentifyingMarks: z
    .string()
    .trim()
    .min(5, 'Add at least one private detail only the true owner would know')
    .max(600, 'Keep private details under 600 characters'),
  privateStickersOrScratches: z.string().max(400).optional(),
  privateEngravingOrSerial: z.string().max(200).optional(),
});

export const reportLostItemSchema = reportLostObjectSchema.superRefine(validateFlexibleLocation);

export const reportFoundItemSchema = reportFoundObjectSchema.superRefine(validateFlexibleLocation);

export const reportItemSchema = z
  .discriminatedUnion('type', [reportLostObjectSchema, reportFoundObjectSchema])
  .superRefine(validateFlexibleLocation);

export type ReportLostFormValues = z.infer<typeof reportLostItemSchema>;
export type ReportFoundFormValues = z.infer<typeof reportFoundItemSchema>;

export const claimSubmissionSchema = z.object({
  ownershipProof: z
    .string()
    .trim()
    .min(10, 'Describe specific details that prove this item belongs to you')
    .max(1000),
  extraProof: z.string().max(500).optional(),
  confirmTruth: z.boolean().refine((val) => val === true, {
    message: 'Please confirm that the information provided is truthful',
  }),
});

export type ClaimSubmissionValues = z.infer<typeof claimSubmissionSchema>;

export const claimInfoResponseSchema = z.object({
  message: z.string().trim().min(5, 'Enter your response for the staff team').max(800),
});

export const claimDecisionSchema = z
  .object({
    decision: z.enum(['request_info', 'approve', 'reject']),
    note: z.string().trim().max(600).optional(),
  })
  .refine(
    (data) => {
      if (data.decision === 'reject' || data.decision === 'request_info') {
        return Boolean(data.note && data.note.trim().length >= 5);
      }
      return true;
    },
    {
      message: 'Please include a short reason or message (at least 5 characters)',
      path: ['note'],
    },
  );

export const abuseReportSchema = z.object({
  reason: z.enum([
    'fake_listing',
    'spam',
    'inappropriate_photo',
    'suspicious_activity',
    'misleading_information',
  ]),
  details: z.string().trim().max(500).optional(),
});

export type AbuseReportValues = z.infer<typeof abuseReportSchema>;

export const profileUpdateSchema = z.object({
  fullName: z.string().trim().min(2, 'Enter your full name').max(80),
  departmentId: z.string().min(1, 'Select a department'),
  institutionalId: z.string().trim().min(4, 'Enter a valid ID').max(32),
  phone: z.string().trim().max(24).optional(),
});

export type ProfileUpdateValues = z.infer<typeof profileUpdateSchema>;

export const adminSettingsSchema = z
  .object({
    institutionName: z.string().trim().min(2).max(120),
    allowedEmailDomains: z.string().trim().min(3, 'Enter at least one domain'),
    itemExpiryDays: z.coerce.number().int().min(7).max(365),
    expiryReminderDaysBefore: z.coerce.number().int().min(1).max(30),
    unclaimedRetentionDays: z.coerce.number().int().min(14).max(730),
    weightCategory: z.coerce.number().int().min(0).max(100),
    weightName: z.coerce.number().int().min(0).max(100),
    weightLocation: z.coerce.number().int().min(0).max(100),
    weightDate: z.coerce.number().int().min(0).max(100),
    weightDescription: z.coerce.number().int().min(0).max(100),
    thresholdHigh: z.coerce.number().int().min(1).max(100),
    thresholdPossible: z.coerce.number().int().min(1).max(99),
  })
  .refine(
    (d) =>
      d.weightCategory + d.weightName + d.weightLocation + d.weightDate + d.weightDescription ===
      100,
    {
      message: 'Matching weights must add up to exactly 100%',
      path: ['weightCategory'],
    },
  )
  .refine((d) => d.thresholdHigh > d.thresholdPossible, {
    message: 'High match threshold must be greater than Possible threshold',
    path: ['thresholdHigh'],
  });

export type AdminSettingsValues = z.infer<typeof adminSettingsSchema>;
