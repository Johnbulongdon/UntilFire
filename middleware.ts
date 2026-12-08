import { NextRequest, NextResponse } from "next/server";

export function middleware(request: NextRequest) {
  const response = NextResponse.next();
  // The policy only sets framing, base and object rules. Browser reports go
  // to the host in NEXT_PUBLIC_SENTRY_DSN. A fetch allow-list that named only
  // that host would block PostHog, Supabase and Stripe.
  response.headers.set("X-Content-Type-Options", "nosniff");
  // The calculator (/embed and /embed/<code>, D-27) is made to sit inside other
  // people's pages; everything else stays unframeable.
  const { pathname } = request.nextUrl;
  if (pathname === "/embed" || pathname.startsWith("/embed/")) {
    response.headers.set("Content-Security-Policy", "frame-ancestors *");
  } else {
    response.headers.set("X-Frame-Options", "DENY");
    response.headers.set("Content-Security-Policy", "frame-ancestors 'none'; base-uri 'self'; object-src 'none'");
  }
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  response.headers.set(
    "Strict-Transport-Security",
    "max-age=31536000; includeSubDomains",
  );
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
