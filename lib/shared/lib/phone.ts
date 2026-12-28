/** Local BY mobile number length without country code (+375). */
export const BY_PHONE_DIGITS_LENGTH = 9;

/**
 * Extracts up to 9 local digits from any phone input
 * (`+375…`, `80…`, masked or raw).
 */
export function sanitizePhoneDigits(raw: string): string {
  let digits = raw.replace(/\D/g, '');

  if (digits.startsWith('375')) {
    digits = digits.slice(3);
  } else if (digits.startsWith('80') && digits.length > BY_PHONE_DIGITS_LENGTH) {
    digits = digits.slice(2);
  }

  return digits.slice(0, BY_PHONE_DIGITS_LENGTH);
}

/** Formats 9 (or fewer) digits as `+375 (xx) xxx-xx-xx`. */
export function formatByPhone(digits: string): string {
  const d = sanitizePhoneDigits(digits);
  if (d.length === 0) {
    return '';
  }

  const partOperator = d.slice(0, 2);
  const partA = d.slice(2, 5);
  const partB = d.slice(5, 7);
  const partC = d.slice(7, 9);

  let formatted = '+375';

  if (partOperator.length > 0) {
    formatted += ` (${partOperator}`;
    if (partOperator.length === 2) {
      formatted += ')';
    }
  }
  if (partA.length > 0) {
    formatted += ` ${partA}`;
  }
  if (partB.length > 0) {
    formatted += `-${partB}`;
  }
  if (partC.length > 0) {
    formatted += `-${partC}`;
  }

  return formatted;
}

/**
 * Resolves the next digit value from text input.
 * If the user backspaces over a mask character, removes the last digit.
 */
export function resolvePhoneDigitsInput(previousDigits: string, nextText: string): string {
  const prev = sanitizePhoneDigits(previousDigits);
  const next = sanitizePhoneDigits(nextText);
  const prevFormatted = formatByPhone(prev);

  if (next.length >= prev.length && nextText.length < prevFormatted.length) {
    return prev.slice(0, -1);
  }

  return next;
}

export function isByPhoneComplete(digits: string): boolean {
  return sanitizePhoneDigits(digits).length === BY_PHONE_DIGITS_LENGTH;
}

/** API body phone: digits only with country code, e.g. `375291112233`. */
export function toApiPhone(digits: string): string {
  const local = sanitizePhoneDigits(digits);
  return `375${local}`;
}
