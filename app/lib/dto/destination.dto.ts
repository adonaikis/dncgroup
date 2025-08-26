import { z } from 'zod';

// ===== DESTINATION DTOs =====

export const CreateDestinationSchema = z.object({
  name: z.string().min(2, 'Le nom doit contenir au moins 2 caractères'),
  country: z.string().min(2, 'Le pays doit contenir au moins 2 caractères'),
  continent: z.string().min(2, 'Le continent doit contenir au moins 2 caractères'),
  description: z.string().optional(),
  image: z.string().url('URL d\'image invalide').optional(),
  gallery: z.array(z.string().url()).default([]),
  price: z.number().positive('Le prix doit être positif'),
  currency: z.string().default('USD'),
  duration: z.string().optional(),
  category: z.enum(['beach', 'mountain', 'city', 'adventure', 'cultural']),
  highlights: z.array(z.string()).default([]),
  bestTime: z.string().optional(),
  activities: z.array(z.string()).default([]),
  featured: z.boolean().default(false),
  isActive: z.boolean().default(true),
});

export const UpdateDestinationSchema = z.object({
  name: z.string().min(2).optional(),
  country: z.string().min(2).optional(),
  continent: z.string().min(2).optional(),
  description: z.string().optional(),
  image: z.string().url().optional(),
  gallery: z.array(z.string().url()).optional(),
  price: z.number().positive().optional(),
  currency: z.string().optional(),
  duration: z.string().optional(),
  category: z.enum(['beach', 'mountain', 'city', 'adventure', 'cultural']).optional(),
  highlights: z.array(z.string()).optional(),
  bestTime: z.string().optional(),
  activities: z.array(z.string()).optional(),
  featured: z.boolean().optional(),
  isActive: z.boolean().optional(),
});

export const DestinationSearchSchema = z.object({
  search: z.string().optional(),
  page: z.number().min(1).default(1),
  limit: z.number().min(1).max(100).default(10),
  category: z.string().optional(),
  continent: z.string().optional(),
  featured: z.boolean().optional(),
  isActive: z.boolean().optional(),
  sortBy: z.string().optional(),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

export type CreateDestinationDto = z.infer<typeof CreateDestinationSchema>;
export type UpdateDestinationDto = z.infer<typeof UpdateDestinationSchema>;
export type DestinationSearchDto = z.infer<typeof DestinationSearchSchema>;