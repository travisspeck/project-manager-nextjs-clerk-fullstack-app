// import { clerkMiddleware } from '@clerk/nextjs/server';

// export default clerkMiddleware();

// export const config = {
//   matcher: [
//     // Skip Next.js internals and all static files, unless found in search params
//     '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
//     // Always run for Clerk's auto-proxy path
//     '/__clerk/:path*',
//     // Always run for API routes
//     '/(api|trpc)(.*)',
//   ],
// };

import { clerkMiddleware } from "@clerk/nextjs/server";

// Next.js 16 handles the network boundary layer using the "proxy" function export
export function proxy(req: any, event: any) {
  return clerkMiddleware()(req, event);
}

export const config = {
  matcher: [
    // Next.js 16 compliant asset-skipping regex to protect against infinite reload cycles
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};