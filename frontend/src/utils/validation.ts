import { z } from 'zod';

// Authentication schemas
export const loginSchema = z.object({
  email: z.string()
    .min(1, 'Email is required')
    .email('Invalid email address'),
  password: z.string()
    .min(8, 'Password must be at least 8 characters')
    .max(100, 'Password must be less than 100 characters'),
});

export const signupSchema = z.object({
  email: z.string()
    .min(1, 'Email is required')
    .email('Invalid email address'),
  password: z.string()
    .min(8, 'Password must be at least 8 characters')
    .max(100, 'Password must be less than 100 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
  confirmPassword: z.string()
    .min(1, 'Please confirm your password'),
  companyName: z.string()
    .min(2, 'Company name must be at least 2 characters')
    .max(100, 'Company name must be less than 100 characters'),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

export const resetPasswordSchema = z.object({
  email: z.string()
    .min(1, 'Email is required')
    .email('Invalid email address'),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string()
    .min(1, 'Current password is required'),
  newPassword: z.string()
    .min(8, 'Password must be at least 8 characters')
    .max(100, 'Password must be less than 100 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
  confirmPassword: z.string()
    .min(1, 'Please confirm your password'),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

// Policy schemas
export const policySchema = z.object({
  name: z.string()
    .min(3, 'Policy name must be at least 3 characters')
    .max(100, 'Policy name must be less than 100 characters'),
  description: z.string()
    .min(10, 'Description must be at least 10 characters')
    .max(1000, 'Description must be less than 1000 characters'),
  version: z.string()
    .min(1, 'Version is required')
    .regex(/^\d+\.\d+(\.\d+)?$/, 'Version must be in format X.Y or X.Y.Z'),
  available_purposes: z.array(z.string())
    .min(1, 'At least one purpose is required'),
  available_data_types: z.array(z.string())
    .min(1, 'At least one data type is required'),
  retention_periods: z.array(z.string())
    .min(1, 'At least one retention period is required'),
});

// Consent schemas
export const consentSchema = z.object({
  user_id: z.string()
    .min(1, 'User ID is required')
    .max(255, 'User ID must be less than 255 characters'),
  policy_id: z.string()
    .uuid('Invalid policy ID format'),
  purposes: z.array(z.string())
    .min(1, 'At least one purpose is required'),
  data_types: z.array(z.string())
    .min(1, 'At least one data type is required'),
  retention_period: z.string()
    .optional(),
});

// API Key schemas
export const apiKeySchema = z.object({
  name: z.string()
    .min(3, 'Key name must be at least 3 characters')
    .max(100, 'Key name must be less than 100 characters'),
  type: z.enum(['publishable', 'secret'], {
    message: 'Key type must be either publishable or secret',
  }),
  environment: z.enum(['test', 'live'], {
    message: 'Environment must be either test or live',
  }),
});

// Company settings schemas
export const companySettingsSchema = z.object({
  name: z.string()
    .min(2, 'Company name must be at least 2 characters')
    .max(100, 'Company name must be less than 100 characters'),
  domain: z.string()
    .optional()
    .refine(
      (val) => !val || /^[a-zA-Z0-9][a-zA-Z0-9-]{0,61}[a-zA-Z0-9]?\.[a-zA-Z]{2,}$/.test(val),
      'Invalid domain format'
    ),
  logo_url: z.string()
    .url('Invalid URL format')
    .optional()
    .or(z.literal('')),
});

// Type exports
export type LoginFormData = z.infer<typeof loginSchema>;
export type SignupFormData = z.infer<typeof signupSchema>;
export type ResetPasswordFormData = z.infer<typeof resetPasswordSchema>;
export type ChangePasswordFormData = z.infer<typeof changePasswordSchema>;
export type PolicyFormData = z.infer<typeof policySchema>;
export type ConsentFormData = z.infer<typeof consentSchema>;
export type ApiKeyFormData = z.infer<typeof apiKeySchema>;
export type CompanySettingsFormData = z.infer<typeof companySettingsSchema>;

// Helper function to get error messages from Zod validation
export function getZodErrors(error: z.ZodError): Record<string, string> {
  const errors: Record<string, string> = {};
  error.issues.forEach((err) => {
    const path = err.path.join('.');
    errors[path] = err.message;
  });
  return errors;
}
