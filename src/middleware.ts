import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

/**
 * Set to "true" in .env.local to skip Clerk auth checks (e.g. demo /groups without login).
 * Restart the dev server after changing.
 */
const middlewareDisabled = process.env.CLERK_MIDDLEWARE_DISABLED === "true";

/** Always public — never call auth.protect() for these. */
const isPublicRoute = createRouteMatcher([
  "/",
  "/sign-in(.*)",
  "/sign-up(.*)",
]);

const isProtectedRoute = createRouteMatcher(["/groups(.*)"]);

export default middlewareDisabled
  ? () => NextResponse.next()
  : clerkMiddleware(async (auth, req) => {
      if (isPublicRoute(req)) {
        return;
      }
      if (isProtectedRoute(req)) {
        await auth.protect();
      }
    });

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
