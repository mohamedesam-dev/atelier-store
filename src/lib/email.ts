export function normalizeEmail(input: unknown) {
  if (typeof input !== "string" || input.length > 254) return null;
  const email = input.trim().toLowerCase();
  return /^[^@\s]+@[^@\s.]+(?:\.[^@\s.]+)+$/.test(email) ? email : null;
}
