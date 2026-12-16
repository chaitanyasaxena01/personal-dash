/**
 * Sanitize post-auth redirect targets to strict same-origin relative paths.
 * Blocks protocol-relative URLs (`//evil.com`), userinfo tricks (`@evil.com`),
 * backslashes, control characters, and absolute external URLs.
 */
export function sanitizeRedirectPath(
  next: string | null | undefined,
  origin = "https://example.com"
): string {
  if (!next) return "/";
  const trimmed = next.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) return "/";
  if (trimmed.includes("\\") || /[\u0000-\u001F\u007F]/.test(trimmed)) {
    return "/";
  }
  try {
    const base = new URL(origin);
    const resolved = new URL(trimmed, base);
    if (resolved.origin !== base.origin) return "/";
    return `${resolved.pathname}${resolved.search}${resolved.hash}`;
  } catch {
    return "/";
  }
}
