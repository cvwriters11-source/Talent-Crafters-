export function whatsappDigits(value: string) {
  const digits = value.replace(/\D/g, "");
  return digits.startsWith("0") && digits.length === 10 ? `27${digits.slice(1)}` : digits;
}

export function phoneKey(value: string) {
  return whatsappDigits(value);
}

export function phoneAccountEmail(phone: string) {
  return `phone.${phoneKey(phone)}@phone.talentcrafters.local`;
}

export function isPhoneAccountEmail(email: string) {
  return email.endsWith("@phone.talentcrafters.local");
}

export function telHref(value: string) {
  return value.replace(/[^\d+]/g, "");
}
