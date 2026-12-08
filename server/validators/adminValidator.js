const { z } = require('zod');
const { normalizeEmail } = require('../utils/normalizers');

const loginSchema = z.object({
  email: z.string({ required_error: 'Email is required.' }),
  password: z.string({ required_error: 'Password is required.' }).min(1, 'Password is required.'),
});

function validateAdminLogin(rawBody) {
  const parsed = loginSchema.safeParse(rawBody);
  if (!parsed.success) {
    return { valid: false, error: 'Email and password are required.', data: null };
  }

  const emailRes = normalizeEmail(parsed.data.email);
  if (!emailRes.valid) {
    return { valid: false, error: 'Please enter a valid admin email address.', data: null };
  }

  return {
    valid: true,
    error: null,
    data: {
      email: emailRes.normalized,
      password: parsed.data.password,
    },
  };
}

module.exports = {
  validateAdminLogin,
};
