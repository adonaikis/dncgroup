import { z } from 'zod';

// ===== BOOKING DTOs =====

export const CreateBookingSchema = z.object({
  clientId: z.string().uuid('ID client invalide'),
  destinationId: z.string().uuid('ID destination invalide'),
  dateDepart: z.string().refine((date) => !isNaN(Date.parse(date)), 'Date de départ invalide'),
  dateRetour: z.string().optional().refine((date) => !date || !isNaN(Date.parse(date)), 'Date de retour invalide'),
  nombrePersonnes: z.number().min(1, 'Au moins 1 personne requise').max(50, 'Maximum 50 personnes'),
  typeVoyage: z.enum(['business', 'leisure', 'group', 'family', 'honeymoon', 'adventure']),
  montantTotal: z.number().positive('Le montant doit être positif'),
  devise: z.string().default('USD'),
  description: z.string().optional(),
  notes: z.string().optional(),
});

export const UpdateBookingSchema = z.object({
  clientId: z.string().uuid().optional(),
  destinationId: z.string().uuid().optional(),
  dateDepart: z.string().refine((date) => !isNaN(Date.parse(date))).optional(),
  dateRetour: z.string().optional().refine((date) => !date || !isNaN(Date.parse(date))).optional(),
  nombrePersonnes: z.number().min(1).max(50).optional(),
  typeVoyage: z.enum(['business', 'leisure', 'group', 'family', 'honeymoon', 'adventure']).optional(),
  status: z.enum(['pending', 'confirmed', 'cancelled', 'completed']).optional(),
  montantTotal: z.number().positive().optional(),
  montantPaye: z.number().min(0).optional(),
  devise: z.string().optional(),
  description: z.string().optional(),
  notes: z.string().optional(),
});

export const BookingSearchSchema = z.object({
  search: z.string().optional(),
  page: z.number().min(1).default(1),
  limit: z.number().min(1).max(100).default(10),
  status: z.string().optional(),
  dateFrom: z.string().optional(),
  dateTo: z.string().optional(),
  clientId: z.string().uuid().optional(),
});

export type CreateBookingDto = z.infer<typeof CreateBookingSchema>;
export type UpdateBookingDto = z.infer<typeof UpdateBookingSchema>;
export type BookingSearchDto = z.infer<typeof BookingSearchSchema>;