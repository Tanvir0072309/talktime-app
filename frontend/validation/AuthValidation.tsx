import { z } from 'zod';

export const signupSchema = z.object({
  confirmPassword: z.string().min(6, 'Confirm password must be at least 6 characters'),
  email: z.string().trim().min(1, 'Email is required').email('Enter a valid email address'),
  name: z.string().trim().min(2, 'Name must be at least 2 characters'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  phoneNumber: z
    .string()
    .trim()
    .min(1, 'Phone number is required')
    .regex(/^[6-9]\d{9}$/, 'Phone Number must be a valid 10-digit number'),
  role: z.enum(['ADMIN', 'EMPLOYEE', 'STORE_MANAGER']).default('EMPLOYEE'),
  storeId: z.string().min(1, 'Store selection is required'),
});

export const loginSchema = z.object({
  identifier: z
    .string()
    .trim()
    .min(1, 'Email or phone is required')
    .refine(val => /\S+@\S+\.\S+/.test(val) || /^\d{10}$/.test(val), {
      message: 'Enter a valid email or 10-digit phone number',
    }),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().min(1, 'Email is required').email('Enter a valid email address'),
});

export const verifyForgotPasswordOtpSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
  otp: z
    .string()
    .length(6, 'OTP must be exactly 6 digits')
    .regex(/^\d{6}$/, 'OTP must be a 6-digit number'),
});

export const resetNewPasswordSchema = z
  .object({
    confirmPassword: z.string().min(6, 'Confirm password must be at least 6 characters'),
    email: z.string().trim().email('Enter a valid email address'),
    newPassword: z
      .string()
      .min(6, 'Password must be at least 6 characters long')
      .max(20, 'Password must not exceed 20 characters'),
    otp: z
      .string()
      .length(6, 'OTP must be exactly 6 digits')
      .regex(/^\d{6}$/, 'OTP must be a 6-digit number'),
  })
  .refine(data => data.newPassword === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });
