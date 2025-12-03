import {z} from 'zod';

export const usernameValidation = z.string()
  .min(3, { message: "Username must be at least 3 characters long" })
  .max(30, { message: "Username must be at most 30 characters long" })
  .regex(/^[a-zA-Z0-9_]+$/, { message: "Username can only contain letters, numbers, and underscores" });


export const signupSchema = z.object({
  username: usernameValidation,
  email: z.string()
    .min(5, { message: "Email must be at least 5 characters long" })
    .max(100, { message: "Email must be at most 100 characters long" })
    .email({ message: "Invalid email address" }),
    password: z.string()
    .min(8, { message: "Password must be at least 8 characters long" })
    .max(100, { message: "Password must be at most 100 characters long" })
    .regex(/^[a-zA-Z0-9_]+$/, { message: "Password can only contain letters, numbers, and underscores" }),
});