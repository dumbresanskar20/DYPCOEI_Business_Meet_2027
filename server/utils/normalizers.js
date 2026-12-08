const { parsePhoneNumberFromString } = require('libphonenumber-js');

function trimString(value) {
  return typeof value === 'string' ? value.trim().replace(/\s+/g, ' ') : '';
}

function normalizeMultilineString(value) {
  return typeof value === 'string'
    ? value
        .replace(/\r\n/g, '\n')
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean)
        .join('\n')
    : '';
}

function normalizePhoneNumber(rawValue, defaultCountry = 'IN') {
  if (typeof rawValue !== 'string') {
    return { valid: false, normalized: '', error: 'Phone number is required.' };
  }

  const trimmed = rawValue.trim();
  if (!trimmed) {
    return { valid: false, normalized: '', error: 'Phone number is required.' };
  }

  // Strip spaces, dashes, and parentheses before parsing
  const cleaned = trimmed.replace(/[\s()-]/g, '');
  const parsed = parsePhoneNumberFromString(cleaned, defaultCountry);

  if (!parsed || !parsed.isValid()) {
    return {
      valid: false,
      normalized: '',
      error: 'Please enter a valid phone number (with country code or 10-digit Indian mobile number).',
    };
  }

  return {
    valid: true,
    normalized: parsed.number,
    error: null,
  };
}

function normalizeEmail(rawValue) {
  if (typeof rawValue !== 'string') {
    return { valid: false, normalized: '', error: 'Email address is required.' };
  }

  const normalized = rawValue.trim().toLowerCase();
  const emailRegex = /^[^\s@<>()[\]\\,;:\s@"]+(\.[^\s@<>()[\]\\,;:\s@"]+)*@[^\s@<>()[\]\\,;:\s@"]+\.[a-zA-Z]{2,}$/;

  if (!normalized || !emailRegex.test(normalized)) {
    return {
      valid: false,
      normalized: '',
      error: 'Please enter a valid email address.',
    };
  }

  return {
    valid: true,
    normalized,
    error: null,
  };
}

function normalizeWebsiteUrl(rawValue) {
  if (rawValue === undefined || rawValue === null) {
    return { valid: true, normalized: '', error: null };
  }

  const trimmed = String(rawValue).trim();
  if (!trimmed) {
    return { valid: true, normalized: '', error: null };
  }

  if (/^(javascript|data|vbscript|file):/i.test(trimmed)) {
    return {
      valid: false,
      normalized: '',
      error: 'Only HTTP and HTTPS website URLs are allowed.',
    };
  }

  const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;

  try {
    const parsed = new URL(withProtocol);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return {
        valid: false,
        normalized: '',
        error: 'Only HTTP and HTTPS website URLs are allowed.',
      };
    }

    if (!parsed.hostname || !parsed.hostname.includes('.') || parsed.hostname.startsWith('.')) {
      return {
        valid: false,
        normalized: '',
        error: 'Please enter a valid company website domain (e.g., https://example.com).',
      };
    }

    return {
      valid: true,
      normalized: parsed.href.replace(/\/+$/, parsed.pathname === '/' ? '' : parsed.pathname),
      error: null,
    };
  } catch {
    return {
      valid: false,
      normalized: '',
      error: 'Please enter a valid website URL.',
    };
  }
}

function sanitizeSpreadsheetCell(value) {
  if (value === null || value === undefined) {
    return '';
  }

  const str = String(value);
  // Neutralize spreadsheet formula injection (=, +, -, @, tab, carriage return)
  if (/^[=+\-@\t\r]/.test(str)) {
    return `'${str}`;
  }
  return str;
}

function sanitizeObjectKeys(input) {
  if (Array.isArray(input)) {
    return input.map(sanitizeObjectKeys);
  }

  if (input && typeof input === 'object' && !(input instanceof Date)) {
    const cleaned = {};
    for (const [key, val] of Object.entries(input)) {
      if (
        key.startsWith('$') ||
        key.includes('.') ||
        key === '__proto__' ||
        key === 'constructor' ||
        key === 'prototype'
      ) {
        continue;
      }
      cleaned[key] = sanitizeObjectKeys(val);
    }
    return cleaned;
  }

  if (typeof input === 'string') {
    return input.replace(/\0/g, '');
  }

  return input;
}

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

module.exports = {
  trimString,
  normalizeMultilineString,
  normalizePhoneNumber,
  normalizeEmail,
  normalizeWebsiteUrl,
  sanitizeSpreadsheetCell,
  sanitizeObjectKeys,
  escapeRegex,
  escapeHtml,
};
