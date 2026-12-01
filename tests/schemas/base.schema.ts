import { ZodArray } from 'zod';
import z = require('zod/v3');

export const BaseSchema = <T extends z.ZodTypeAny>(itemSchema: T) => {
  return z.object({
    success: z.boolean(), // request status
    count: z.number().min(1), // Total of ammo item returned
    total: z.number().min(1), // Total of the ammo item
    data: z.array(itemSchema), // return object 
  });
};

// Automatically infer the TypeScript type
// export type baseSchema = z.infer<typeof BaseSchema>;

