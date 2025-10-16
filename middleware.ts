import { precompute } from "flags/next";
import { type NextRequest, NextResponse } from "next/server";
import { FLAGS, getOrGenerateVisitorId } from "./lib/flags";

// Set to true to enable the workaround that prevents double-rewriting
const ENABLE_FIX = false;

const COOKIE_NAME = "visitor-id";
const HEADER_NAME = "x-visitor-id";

// Match all routes except static assets and API routes
export const config = { matcher: ["/((?!_next|api).*)"] };

export async function middleware(request: NextRequest) {
  console.log("[Middleware] Processing:", request.nextUrl.pathname);

  // WORKAROUND: Check if the flags JWT is already in the URL
  // This prevents the middleware from rewriting the URL twice,
  // which causes OpenGraph images to 404.
  if (ENABLE_FIX) {
    const pathSegments = request.nextUrl.pathname.split("/");
    if (
      pathSegments.length >= 2 &&
      pathSegments[1].split(".").length === 3 &&
      pathSegments[1].split(".")[0].startsWith("eyJ")
    ) {
      console.log("[Middleware] Skipping - JWT already in URL (FIX ENABLED)");
      return NextResponse.next();
    }
  }

  console.log("[Middleware] Will rewrite with precomputed flags");

  // Get or generate visitor ID for A/B testing
  const visitorID = await getOrGenerateVisitorId(
    request.cookies,
    request.headers
  );

  // Precompute flags and rewrite the URL to include them
  const flagsJWT = await precompute(FLAGS);
  const rewriteURL = `/${flagsJWT}${request.nextUrl.pathname}${request.nextUrl.search}`;

  console.log("[Middleware] Rewriting to:", rewriteURL);

  const response = NextResponse.rewrite(new URL(rewriteURL, request.url), {
    request,
    headers: {
      [HEADER_NAME]: visitorID,
    },
  });

  response.cookies.set(COOKIE_NAME, visitorID, {
    path: "/",
    httpOnly: true,
    sameSite: "lax",
  });

  return response;
}
