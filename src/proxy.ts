import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, profileIdFromToken } from "@/lib/session-token";

/**
 * Optimistic gate: the signed cookie is verified before /app renders. The
 * database check in `app/app/layout.tsx` remains the authoritative one.
 */
export function proxy(request: NextRequest) {
  if (profileIdFromToken(request.cookies.get(SESSION_COOKIE)?.value)) return NextResponse.next();
  const destination = new URL("/connexion", request.url);
  destination.searchParams.set("next", `${request.nextUrl.pathname}${request.nextUrl.search}`);
  return NextResponse.redirect(destination);
}

export const config = {
  matcher: ["/app/:path*"],
};
