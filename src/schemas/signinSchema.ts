import {z} from 'zod';

export const signInSchema = z.object({
    identifier: z.string().email().or(z.string().min(3)),
    password: z.string().min(8),
})