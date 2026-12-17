/** Keeps post-login redirects on this site. */
export function safeNextPath(value?: string | string[] | null) {
  const candidate = Array.isArray(value) ? value[0] : value;
  if (!candidate || !candidate.startsWith("/") || candidate.startsWith("//") || candidate.startsWith("/\\")) {
    return "/app";
  }
  return candidate;
}
