import { z } from 'zod';

// ===== PAYMENT DTOs =====

export const CreatePaymentSchema = z.object({
  bookingId: z.string().uuid('ID de réservation invalide'),
  amount: z.number().positive('Le montant doit être positif'),
  currency: z.string().default('USD'),
  type: z.enum(['advance', 'partial', 'final']),
  method: z.enum(['cash', 'card', 'transfer', 'mobile_money']),
  description: z.string().optional(),
  notes: z.string().optional(),
});

export const UpdatePaymentSchema = z.object({
  amount: z.number().positive().optional(),
  status: z.enum(['pending', 'completed', 'failed', 'cancelled']).optional(),
  paidAt: z.string().optional(),
  description: z.string().optional(),
  notes: z.string().optional(),
});

export const CreateInvoiceSchema = z.object({
  bookingId: z.string().uuid('ID de réservation invalide'),
  paymentId: z.string().uuid().optional(),
  amount: z.number().positive('Le montant doit être positif'),
  currency: z.string().default('USD'),
  taxAmount: z.number().min(0).default(0),
  dueDate: z.string().refine((date) => !isNaN(Date.parse(date)), 'Date d\'échéance invalide'),
  description: z.string().optional(),
  notes: z.string().optional(),
  items: z.array(z.object({
    description: z.string(),
    quantity: z.number().positive(),
    unitPrice: z.number().positive(),
    total: z.number().positive()
  })).optional(),
});

export const PaymentSearchSchema = z.object({
  search: z.string().optional(),
  page: z.number().min(1).default(1),
  limit: z.number().min(1).max(100).default(10),
  status: z.string().optional(),
  type: z.string().optional(),
  method: z.string().optional(),
  dateFrom: z.string().optional(),
  dateTo: z.string().optional(),
  bookingId: z.string().uuid().optional(),
});

export type CreatePaymentDto = z.infer<typeof CreatePaymentSchema>;
export type UpdatePaymentDto = z.infer<typeof UpdatePaymentSchema>;
export type CreateInvoiceDto = z.infer<typeof CreateInvoiceSchema>;
export type PaymentSearchDto = z.infer<typeof PaymentSearchSchema>;