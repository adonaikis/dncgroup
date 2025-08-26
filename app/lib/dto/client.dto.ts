import { z } from 'zod';

// ===== CLIENT DTOs =====

export const CreateClientSchema = z.object({
  nom: z.string().min(2, 'Le nom doit contenir au moins 2 caractères'),
  prenom: z.string().min(2, 'Le prénom doit contenir au moins 2 caractères'),
  email: z.string().email('Email invalide'),
  phone: z.string().min(8, 'Numéro de téléphone invalide'),
  whatsapp: z.string().optional(),
  dateNaissance: z.string().optional(),
  adresse: z.string().optional(),
  ville: z.string().optional(),
  pays: z.string().optional(),
  codePostal: z.string().optional(),
  preferences: z.record(z.string(), z.any()).optional(),
  notes: z.string().optional(),
  isVip: z.boolean().default(false).pipe(z.boolean()), // <-- pipe rend le type non optionnel
  notificationMethod: z.enum(['email', 'sms']).default('email').pipe(z.enum(['email', 'sms'])),
});

export type CreateClientData = z.infer<typeof CreateClientSchema>;


export const UpdateClientSchema = z.object({
  nom: z.string().min(2).optional(),
  prenom: z.string().min(2).optional(),
  email: z.string().email().optional(),
  phone: z.string().min(8).optional(),
  whatsapp: z.string().optional(),
  dateNaissance: z.string().optional(),
  adresse: z.string().optional(),
  ville: z.string().optional(),
  pays: z.string().optional(),
  codePostal: z.string().optional(),
  preferences: z.record(z.string(), z.any()).optional(),
  notes: z.string().optional(),
  isActive: z.boolean().optional(),
  isVip: z.boolean().optional(),
});

export const ClientSearchSchema = z.object({
  search: z.string().optional(),
  page: z.number().min(1).default(1),
  limit: z.number().min(1).max(100).default(10),
  sortBy: z.string().optional(),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
  isActive: z.boolean().optional(),
  isVip: z.boolean().optional(),
});

export type CreateClientDto = z.infer<typeof CreateClientSchema>;
export type UpdateClientDto = z.infer<typeof UpdateClientSchema>;
export type ClientSearchDto = z.infer<typeof ClientSearchSchema>;