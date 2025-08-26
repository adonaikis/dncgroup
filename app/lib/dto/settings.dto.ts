import { z } from 'zod';

// ===== SETTINGS DTOs =====

export const UpdateCompanySettingsSchema = z.object({
  companyName: z.string().min(2, 'Nom de l\'entreprise requis'),
  companyEmail: z.string().email('Email invalide'),
  companyPhone: z.string().optional(),
  companyAddress: z.string().optional(),
  companyWebsite: z.string().url('URL invalide').optional(),
  companyLogo: z.string().url('URL invalide').optional(),
  timezone: z.string().default('Africa/Kinshasa'),
  currency: z.string().default('USD'),
  language: z.string().default('fr'),
  emailSignature: z.string().optional(),
  smsSignature: z.string().optional(),
});

export const UpdateNotificationSettingsSchema = z.object({
  emailEnabled: z.boolean().default(true),
  smsEnabled: z.boolean().default(false),
  whatsappEnabled: z.boolean().default(false),
  loginAlerts: z.boolean().default(true),
  bookingAlerts: z.boolean().default(true),
  paymentAlerts: z.boolean().default(true),
  marketingEmails: z.boolean().default(false),
  emailProvider: z.enum(['sendgrid', 'mailgun', 'ses']).optional(),
  smsProvider: z.enum(['twilio', 'nexmo', 'africas_talking']).optional(),
});

export const UpdateSecuritySettingsSchema = z.object({
  sessionTimeout: z.number().min(15).max(1440).default(480), // minutes
  maxLoginAttempts: z.number().min(3).max(10).default(5),
  passwordMinLength: z.number().min(6).max(20).default(8),
  requireSpecialChars: z.boolean().default(true),
  requireNumbers: z.boolean().default(true),
  requireUppercase: z.boolean().default(true),
  twoFactorEnabled: z.boolean().default(false),
  ipWhitelist: z.array(z.string()).optional(),
});

export type UpdateCompanySettingsDto = z.infer<typeof UpdateCompanySettingsSchema>;
export type UpdateNotificationSettingsDto = z.infer<typeof UpdateNotificationSettingsSchema>;
export type UpdateSecuritySettingsDto = z.infer<typeof UpdateSecuritySettingsSchema>;