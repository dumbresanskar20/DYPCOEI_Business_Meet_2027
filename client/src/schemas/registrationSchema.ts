import { z } from 'zod';
import { parsePhoneNumberFromString } from 'libphonenumber-js';
import { BUSINESS_CATEGORIES, INDIAN_STATES_AND_UTS } from '../utils/constants';

function isValidPhoneNumber(value: string): boolean {
  const cleaned = value.trim().replace(/[\s()-]/g, '');
  if (!cleaned) return false;
  const parsed = parsePhoneNumberFromString(cleaned, 'IN');
  return Boolean(parsed && parsed.isValid());
}

export function isValidOptionalHttpUrl(value: string | undefined): boolean {
  const trimmed = (value || '').trim();
  if (!trimmed) return true;
  if (/^(javascript|data|vbscript|file):/i.test(trimmed)) return false;
  const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(withProtocol);
    return (
      (parsed.protocol === 'http:' || parsed.protocol === 'https:') &&
      Boolean(parsed.hostname) &&
      parsed.hostname.includes('.') &&
      !parsed.hostname.startsWith('.')
    );
  } catch {
    return false;
  }
}

export const registrationFormSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, 'Full name must be at least 2 characters.')
      .max(120, 'Full name cannot exceed 120 characters.'),
    mobileNumber: z
      .string()
      .trim()
      .min(1, 'Mobile number is required.')
      .refine(isValidPhoneNumber, 'Please enter a valid mobile number (e.g., +91 98XXXXXXXX).'),
    whatsappSameAsMobile: z.boolean().default(false),
    whatsappNumber: z
      .string()
      .trim()
      .min(1, 'WhatsApp number is required.')
      .refine(isValidPhoneNumber, 'Please enter a valid WhatsApp number.'),
    email: z
      .string()
      .trim()
      .min(1, 'Email address is required.')
      .email('Please enter a valid email address.'),
    city: z
      .string()
      .trim()
      .min(2, 'City is required.')
      .max(100, 'City cannot exceed 100 characters.'),
    state: z
      .string()
      .trim()
      .refine((val) => INDIAN_STATES_AND_UTS.includes(val), {
        message: 'Please select a valid Indian state or union territory.',
      }),
    businessName: z
      .string()
      .trim()
      .min(2, 'Business name is required.')
      .max(160, 'Business name cannot exceed 160 characters.'),
    designation: z
      .string()
      .trim()
      .min(2, 'Designation is required.')
      .max(120, 'Designation cannot exceed 120 characters.'),
    businessCategory: z
      .string()
      .trim()
      .refine((val) => BUSINESS_CATEGORIES.includes(val), {
        message: 'Please select a business category.',
      }),
    customBusinessCategory: z.string().trim().optional().default(''),
    companyWebsite: z
      .string()
      .trim()
      .optional()
      .default('')
      .refine(isValidOptionalHttpUrl, 'Please enter a valid HTTP or HTTPS website URL.'),
    businessAddress: z
      .string()
      .trim()
      .min(5, 'Please enter your complete business address.')
      .max(500, 'Business address cannot exceed 500 characters.'),
    privacyConsent: z.boolean().refine((val) => val === true, {
      message: 'You must agree to the privacy policy to complete registration.',
    }),
    futureCommunicationConsent: z.boolean().default(false),
  })
  .superRefine((data, ctx) => {
    if (data.businessCategory === 'Other') {
      const custom = (data.customBusinessCategory || '').trim();
      if (custom.length < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['customBusinessCategory'],
          message: 'Please specify your business category.',
        });
      } else if (custom.length > 120) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['customBusinessCategory'],
          message: 'Business category cannot exceed 120 characters.',
        });
      }
    }
  });

export type RegistrationFormValues = z.infer<typeof registrationFormSchema>;
