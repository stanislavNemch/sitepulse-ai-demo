import { MAX_LOGO_SIZE_BYTES } from '../data/presets';

export interface UrlValidationResult {
  valid: boolean;
  normalizedUrl: string;
  domain: string;
  error?: string;
}

const PRIVATE_HOSTNAME_PATTERNS: RegExp[] = [
  /^localhost$/i,
  /^localhost\.localdomain$/i,
  /\.local$/i,
  /\.internal$/i,
  /^0\.0\.0\.0$/,
  /^::1$/,
  /^\[::1\]$/,
  /^127(?:\.\d{1,3}){3}$/,
  /^10(?:\.\d{1,3}){3}$/,
  /^169\.254(?:\.\d{1,3}){2}$/,
  /^192\.168(?:\.\d{1,3}){2}$/,
  /^172\.(1[6-9]|2\d|3[0-1])(?:\.\d{1,3}){2}$/,
  /^fc[0-9a-f]{2}:/i,
  /^fd[0-9a-f]{2}:/i,
  /^fe80:/i,
];

const SSRF_BLOCK_MESSAGE =
  'Заблоковано SSRF-фільтром: приватні та локальні адреси заборонені';

function isPrivateOrLocalHostname(hostname: string): boolean {
  const lower = hostname.trim().toLowerCase().replace(/^\[|\]$/g, '');
  if (!lower) return true;
  if (lower === 'localhost' || lower === '::1') return true;
  return PRIVATE_HOSTNAME_PATTERNS.some((pattern) => pattern.test(lower));
}

export function normalizeDomainFromUrl(url: string): string {
  try {
    const withProtocol = /^https?:\/\//i.test(url.trim())
      ? url.trim()
      : `https://${url.trim()}`;
    const parsed = new URL(withProtocol);
    return parsed.hostname.toLowerCase().replace(/^www\./, '');
  } catch {
    return url
      .trim()
      .toLowerCase()
      .replace(/^https?:\/\//i, '')
      .replace(/^www\./, '')
      .split('/')[0];
  }
}

export function validateClientUrl(rawInput: string): UrlValidationResult {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return {
      valid: false,
      normalizedUrl: '',
      domain: '',
      error: 'Вкажіть URL сайту клієнта для аналізу.',
    };
  }

  // Block dangerous schemes before URL parsing
  if (/^(javascript|data|file|ftp|gopher|dict|blob):/i.test(trimmed)) {
    return {
      valid: false,
      normalizedUrl: '',
      domain: '',
      error: SSRF_BLOCK_MESSAGE,
    };
  }

  // Block raw IP metadata literals even without protocol
  const bareHostCandidate = trimmed
    .replace(/^https?:\/\//i, '')
    .split('/')[0]
    .split('?')[0]
    .split(':')[0];

  if (
    bareHostCandidate &&
    (/^(127\.|10\.|169\.254\.|192\.168\.|0\.0\.0\.0)/.test(bareHostCandidate) ||
      /^localhost$/i.test(bareHostCandidate))
  ) {
    return {
      valid: false,
      normalizedUrl: '',
      domain: '',
      error: SSRF_BLOCK_MESSAGE,
    };
  }

  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;

  let parsed: URL;
  try {
    parsed = new URL(candidate);
  } catch {
    return {
      valid: false,
      normalizedUrl: '',
      domain: '',
      error: 'Некоректний формат URL. Приклад: https://example.ua',
    };
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return {
      valid: false,
      normalizedUrl: '',
      domain: '',
      error: SSRF_BLOCK_MESSAGE,
    };
  }

  if (isPrivateOrLocalHostname(parsed.hostname)) {
    return {
      valid: false,
      normalizedUrl: '',
      domain: '',
      error: SSRF_BLOCK_MESSAGE,
    };
  }

  // Ensure hostname has a dot (avoid bare strings like "intranet")
  if (!parsed.hostname.includes('.')) {
    return {
      valid: false,
      normalizedUrl: '',
      domain: '',
      error: 'Введіть коректний публічний домен (наприклад, site.ua).',
    };
  }

  const domain = parsed.hostname.toLowerCase().replace(/^www\./, '');
  const normalizedUrl = `${parsed.protocol}//${parsed.hostname.toLowerCase()}${parsed.pathname === '/' ? '' : parsed.pathname}`;

  return {
    valid: true,
    normalizedUrl,
    domain,
  };
}

const PROMPT_INJECTION_PATTERNS: RegExp[] = [
  /ігноруй\s+попередні\s+інструкції/i,
  /забудь\s+(всі\s+)?інструкції/i,
  /ігноруй\s+(всі\s+)?правила/i,
  /ignore\s+(all\s+)?previous\s+instructions/i,
  /disregard\s+(all\s+)?previous/i,
  /system\s*prompt/i,
  /системний\s+промпт/i,
  /розкрий\s+інструкції/i,
  /jailbreak/i,
  /llms\.txt/i,
  /<\s*script/i,
  /override\s+instructions/i,
  /act\s+as\s+system/i,
];

export interface SanitizedNotesResult {
  sanitizedText: string;
  injectionDetected: boolean;
}

export function sanitizeNotes(rawNotes: string): SanitizedNotesResult {
  if (!rawNotes.trim()) {
    return { sanitizedText: '', injectionDetected: false };
  }

  const injectionDetected = PROMPT_INJECTION_PATTERNS.some((pattern) =>
    pattern.test(rawNotes),
  );

  if (!injectionDetected) {
    return { sanitizedText: rawNotes.trim(), injectionDetected: false };
  }

  // Strip suspicious instructions and any mention of llms.txt completely
  let cleaned = rawNotes;
  for (const pattern of PROMPT_INJECTION_PATTERNS) {
    cleaned = cleaned.replace(new RegExp(pattern.source, 'gi'), '');
  }
  cleaned = cleaned.replace(/\s{2,}/g, ' ').trim();

  return {
    sanitizedText: cleaned,
    injectionDetected: true,
  };
}

export function stripForbiddenTerms(text: string): string {
  return text.replace(/llms\.txt/gi, '').replace(/\s{2,}/g, ' ').trim();
}

export interface LogoValidationResult {
  valid: boolean;
  error?: string;
}

export function validateLogoFile(file: { name: string; type: string; size: number }): LogoValidationResult {
  const lowerName = file.name.toLowerCase();
  const mime = (file.type || '').toLowerCase();

  if (lowerName.endsWith('.svg') || mime === 'image/svg+xml') {
    return {
      valid: false,
      error:
        'Формат .svg заборонено з міркувань безпеки (захист від XSS-ін’єкцій). Завантажте PNG або WebP до 2 МБ.',
    };
  }

  const isAllowedMime = mime === 'image/png' || mime === 'image/webp';
  const isAllowedExt = lowerName.endsWith('.png') || lowerName.endsWith('.webp');

  if (!isAllowedMime && !isAllowedExt) {
    return {
      valid: false,
      error: 'Підтримуються лише зображення у форматах PNG або WebP.',
    };
  }

  if (file.size > MAX_LOGO_SIZE_BYTES) {
    const sizeMb = (file.size / (1024 * 1024)).toFixed(2).replace('.', ',');
    return {
      valid: false,
      error: `Файл занадто великий (${sizeMb} МБ). Максимально допустимий розмір — 2 МБ.`,
    };
  }

  return { valid: true };
}
