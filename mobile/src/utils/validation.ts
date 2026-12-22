import { z } from "zod";

// Backend registerUser requires: name, valid email, password >= 8 chars.
export const loginSchema = z.object({
  email: z.string().trim().min(1, "Email is required").email("Enter a valid email"),
  password: z.string().min(1, "Password is required"),
});

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, "Enter your full name"),
    email: z.string().trim().min(1, "Email is required").email("Enter a valid email"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string().min(1, "Confirm your password"),
  })
  .refine((v) => v.password === v.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
  });

export const addressSchema = z.object({
  firstName: z.string().trim().min(1, "First name is required"),
  lastName: z.string().trim().min(1, "Last name is required"),
  email: z.string().trim().min(1, "Email is required").email("Enter a valid email"),
  street: z.string().trim().min(3, "Street address is required"),
  city: z.string().trim().min(1, "City is required"),
  state: z.string().trim().min(1, "State is required"),
  zipcode: z.string().trim().regex(/^[A-Za-z0-9 -]{3,10}$/, "Enter a valid ZIP / PIN code"),
  country: z.string().trim().min(1, "Country is required"),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[0-9 ()-]{7,15}$/, "Enter a valid phone number"),
});

export type LoginForm = z.infer<typeof loginSchema>;
export type RegisterForm = z.infer<typeof registerSchema>;
export type AddressForm = z.infer<typeof addressSchema>;
