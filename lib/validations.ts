/**
 * MoodSync – Input Validation & Sanitization
 *
 * Centralised validation to prevent XSS, injection, and malformed data from
 * reaching the database or being rendered in the UI.
 */

// ─── Constants ───────────────────────────────────────────────────────────────

export const MAX_CHECKIN_TEXT = 2000;
export const MAX_NAME_LENGTH = 100;
export const MAX_PET_NAME_LENGTH = 40;
export const MAX_INVITE_CODE_LENGTH = 20;
export const MAX_TTS_TEXT = 500;
export const MAX_EMAIL_LENGTH = 254;
export const MIN_PASSWORD_LENGTH = 8;
export const MAX_PASSWORD_LENGTH = 128;
export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

// ─── Sanitisation ────────────────────────────────────────────────────────────

/**
 * Strip HTML tags and trim whitespace to prevent stored XSS.
 */
export function sanitiseText(input: string): string {
  return input
    .replace(/<[^>]*>/g, "") // strip HTML tags
    .replace(/[<>"'`]/g, "") // strip remaining dangerous chars
    .trim();
}

/**
 * Sanitise and enforce a maximum length.
 */
export function sanitiseAndTrim(input: string, maxLength: number): string {
  return sanitiseText(input).slice(0, maxLength);
}

// ─── Validators ──────────────────────────────────────────────────────────────

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

export function validateCheckInText(text: unknown): ValidationResult {
  if (!text || typeof text !== "string" || text.trim().length === 0) {
    return { valid: false, error: "El texto es requerido" };
  }
  if (text.length > MAX_CHECKIN_TEXT) {
    return { valid: false, error: `El texto no debe exceder ${MAX_CHECKIN_TEXT} caracteres` };
  }
  return { valid: true };
}

export function validateSource(source: unknown): ValidationResult {
  const allowed = ["text", "voice"];
  if (source && !allowed.includes(source as string)) {
    return { valid: false, error: "Fuente no válida (text | voice)" };
  }
  return { valid: true };
}

export function validateName(name: unknown): ValidationResult {
  if (!name || typeof name !== "string" || name.trim().length === 0) {
    return { valid: false, error: "El nombre es requerido" };
  }
  if (name.length > MAX_NAME_LENGTH) {
    return { valid: false, error: `El nombre no debe exceder ${MAX_NAME_LENGTH} caracteres` };
  }
  return { valid: true };
}

export function validatePetName(name: unknown): ValidationResult {
  if (!name || typeof name !== "string" || name.trim().length === 0) {
    return { valid: false, error: "El nombre de la mascota es requerido" };
  }
  if (name.length > MAX_PET_NAME_LENGTH) {
    return { valid: false, error: `El nombre no debe exceder ${MAX_PET_NAME_LENGTH} caracteres` };
  }
  return { valid: true };
}

export function validateInviteCode(code: unknown): ValidationResult {
  if (!code || typeof code !== "string" || code.trim().length === 0) {
    return { valid: false, error: "El código de invitación es requerido" };
  }
  if (code.length > MAX_INVITE_CODE_LENGTH) {
    return { valid: false, error: "Código de invitación no válido" };
  }
  // Only alphanumeric
  if (!/^[a-zA-Z0-9]+$/.test(code)) {
    return { valid: false, error: "Código de invitación no válido" };
  }
  return { valid: true };
}

export function validateTTSText(text: unknown): ValidationResult {
  if (!text || typeof text !== "string" || text.trim().length === 0) {
    return { valid: false, error: "El texto es requerido" };
  }
  if (text.length > MAX_TTS_TEXT) {
    return { valid: false, error: `El texto no debe exceder ${MAX_TTS_TEXT} caracteres` };
  }
  return { valid: true };
}

export function validateEmail(email: unknown): ValidationResult {
  if (!email || typeof email !== "string") {
    return { valid: false, error: "El correo es requerido" };
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email) || email.length > MAX_EMAIL_LENGTH) {
    return { valid: false, error: "Correo electrónico no válido" };
  }
  return { valid: true };
}

export function validatePassword(password: unknown): ValidationResult {
  if (!password || typeof password !== "string") {
    return { valid: false, error: "La contraseña es requerida" };
  }
  if (password.length < MIN_PASSWORD_LENGTH) {
    return { valid: false, error: `La contraseña debe tener al menos ${MIN_PASSWORD_LENGTH} caracteres` };
  }
  if (password.length > MAX_PASSWORD_LENGTH) {
    return { valid: false, error: "La contraseña es demasiado larga" };
  }
  return { valid: true };
}

export function validateTheme(theme: unknown): ValidationResult {
  const allowed = ["light", "dark", "system"];
  if (theme && !allowed.includes(theme as string)) {
    return { valid: false, error: "Tema no válido" };
  }
  return { valid: true };
}

export function validateImageFile(file: File | null): ValidationResult {
  if (!file) {
    return { valid: false, error: "Imagen requerida" };
  }
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return { valid: false, error: "Tipo de imagen no permitido (JPEG, PNG, WebP, GIF)" };
  }
  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return { valid: false, error: "La imagen no debe exceder 5 MB" };
  }
  return { valid: true };
}

export function validateEmotion(emotion: unknown): ValidationResult {
  const allowed = ["joy", "sadness", "anger", "fear", "surprise", "disgust", "neutral"];
  if (emotion && !allowed.includes(emotion as string)) {
    return { valid: false, error: "Emoción no válida" };
  }
  return { valid: true };
}

export function validateDays(days: unknown): number {
  const n = Number(days);
  if (isNaN(n) || n < 1) return 7;
  if (n > 90) return 90;
  return Math.floor(n);
}

export function validateLimit(limit: unknown): number {
  const n = Number(limit);
  if (isNaN(n) || n < 1) return 30;
  if (n > 100) return 100;
  return Math.floor(n);
}

/**
 * Validate that a string looks like a UUID v4. Prevents SQL-injection-like
 * tampering when ids are passed as query params.
 */
export function isValidUUID(id: unknown): boolean {
  if (typeof id !== "string") return false;
  return /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id);
}
