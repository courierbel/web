/** Formats BY phone as `+375 (XX) XXX-XX-XX`. Falls back to original if not parseable. */
export function formatPhone(phone: string | null | undefined): string {
  if (!phone) {
    return '';
  }

  const digits = phone.replace(/\D/g, '');
  let national: string | null = null;

  if (digits.startsWith('375') && digits.length >= 12) {
    national = digits.slice(3, 12);
  } else if (digits.startsWith('80') && digits.length >= 11) {
    national = digits.slice(2, 11);
  } else if (digits.length === 9) {
    national = digits;
  } else if (digits.length > 9) {
    national = digits.slice(-9);
  }

  if (!national || national.length !== 9) {
    return phone;
  }

  return `+375 (${national.slice(0, 2)}) ${national.slice(2, 5)}-${national.slice(5, 7)}-${national.slice(7, 9)}`;
}
