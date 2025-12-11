import { z } from 'zod';

export const addToListSchema = z.object({
  contentId: z.string().min(1, 'Content ID is required'),
});

export type AddToListDto = z.infer<typeof addToListSchema>;


