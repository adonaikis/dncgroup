import { z } from 'zod';

// ===== MESSAGE DTOs =====

export const CreateMessageSchema = z.object({
  subject: z.string().min(1, 'Sujet requis'),
  content: z.string().min(1, 'Contenu requis'),
  type: z.enum(['email', 'sms', 'whatsapp']).default('email'),
  recipients: z.array(z.string().uuid()).min(1, 'Au moins un destinataire requis'),
  recipientType: z.enum(['users', 'clients', 'custom']).default('clients'),
  customRecipients: z.array(z.string().email()).optional(),
  scheduledAt: z.string().optional(),
  priority: z.enum(['low', 'normal', 'high']).default('normal'),
  template: z.string().optional(),
  variables: z.record(z.string(), z.string()).optional(),
});

export const UpdateMessageSchema = z.object({
  subject: z.string().min(1).optional(),
  content: z.string().min(1).optional(),
  scheduledAt: z.string().optional(),
  priority: z.enum(['low', 'normal', 'high']).optional(),
  status: z.enum(['draft', 'scheduled', 'sent', 'failed']).optional(),
});

export const MessageSearchSchema = z.object({
  search: z.string().optional(),
  page: z.number().min(1).default(1),
  limit: z.number().min(1).max(100).default(10),
  type: z.string().optional(),
  status: z.string().optional(),
  dateFrom: z.string().optional(),
  dateTo: z.string().optional(),
});

export type CreateMessageDto = z.infer<typeof CreateMessageSchema>;
export type UpdateMessageDto = z.infer<typeof UpdateMessageSchema>;
export type MessageSearchDto = z.infer<typeof MessageSearchSchema>;