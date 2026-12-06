/**
 * Masks customer email addresses for public (non-admin) API callers: the live demo is
 * open to anyone, so sender addresses must not leak. The app's own domain stays readable.
 *
 * "priya.raman@northwind.example" -> "p•••@northwind.example"
 */
const EMAIL = /([A-Za-z0-9._%+-])[A-Za-z0-9._%+-]*@([A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+)/g;
const KEEP_DOMAINS = ["quotes.joanathan.in"];

export function maskEmailsInText(text: string): string {
  return text.replace(EMAIL, (match, first: string, domain: string) =>
    KEEP_DOMAINS.includes(domain.toLowerCase()) ? match : `${first}•••@${domain}`,
  );
}

/** Returns a deep copy of a JSON value with every email in every string masked. */
export function maskEmails<T>(value: T): T {
  if (typeof value === "string") return maskEmailsInText(value) as T;
  if (Array.isArray(value)) return value.map((v) => maskEmails(v)) as T;
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) out[k] = maskEmails(v);
    return out as T;
  }
  return value;
}
