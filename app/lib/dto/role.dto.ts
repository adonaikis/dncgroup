import { z } from 'zod';

// ===== ROLE DTOs =====

export const CreateRoleSchema = z.object({
  name: z.string().min(2, "Le nom du rôle doit contenir au moins 2 caractères"),
  description: z.string().optional(),
  permissions: z.array(z.string()).default([]).transform(p => p ?? []),
});

export const UpdateRoleSchema = z.object({
  name: z.string().min(2).optional(),
  description: z.string().optional(),
  isActive: z.boolean().optional(),
  permissions: z.array(z.string()).optional(),
});

export const AssignRoleSchema = z.object({
  userId: z.string().uuid(),
  roleId: z.string().uuid(),
});

export const CreatePermissionSchema = z.object({
  name: z.string().min(2, 'Le nom de la permission doit contenir au moins 2 caractères'),
  description: z.string().optional(),
  category: z.string().optional(),
});

export const UpdatePermissionSchema = z.object({
  name: z.string().min(2).optional(),
  description: z.string().optional(),
  category: z.string().optional(),
});

export type CreateRoleDto = z.infer<typeof CreateRoleSchema>;
export type UpdateRoleDto = z.infer<typeof UpdateRoleSchema>;
export type AssignRoleDto = z.infer<typeof AssignRoleSchema>;
export type CreatePermissionDto = z.infer<typeof CreatePermissionSchema>;
export type UpdatePermissionDto = z.infer<typeof UpdatePermissionSchema>;