# Flags SDK + Next.js OpenGraph Image Bug Reproduction

This is a minimal reproduction of a bug where Vercel's Flags SDK causes Next.js OpenGraph images to 404 due to double URL rewriting.

## The Bug

When using Flags SDK's `precompute` middleware pattern with Next.js OpenGraph images, the middleware rewrites URLs twice, causing 404 errors.

### What Happens

1. **First rewrite:** User requests `/test-route`
   - Middleware rewrites to `/{JWT}/test-route`
2. **OpenGraph generation:** Next.js generates metadata with OpenGraph image URL
   - The generated URL already includes the JWT: `/{JWT}/test-route/opengraph-image-[hash]`
3. **Second rewrite:** Browser requests the OpenGraph image
   - Middleware intercepts `/{JWT}/test-route/opengraph-image-[hash]`
   - Rewrites it again to `/{JWT}/{JWT}/test-route/opengraph-image-[hash]`
4. **404:** The double-JWT URL doesn't match any route

### Example URLs

**Expected:** `http://localhost:3002/eyJhbGciOi...JWT.../test-route/opengraph-image-abc123`  
**Actual:** `http://localhost:3002/eyJhbGciOi...JWT.../eyJhbGciOi...JWT.../test-route/opengraph-image-abc123` (404)

Note: The middleware rewrites `/test-route` to `/{JWT}/test-route` which maps to `app/[code]/test-route/page.tsx`. The bug occurs when the OpenGraph image URL gets rewritten twice.

## Setup

1. Install dependencies:

```bash
npm install
```

Note: If you see TypeScript errors before running `npm install`, they will be resolved once the dependencies are installed.

2. Generate a Flags SDK secret:

```bash
# Generate a random 32-character secret
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

3. Create a `.env.local` file with the secret:

```bash
echo "FLAGS_SECRET=your_generated_secret_here" > .env.local
```

Replace `your_generated_secret_here` with the secret generated in step 2.

The `FLAGS_SECRET` is used by the Flags SDK to sign the JWT tokens that get embedded in URLs. Without this secret, the middleware won't work properly.

4. Start the dev server:

```bash
npm run dev
```

5. Open http://localhost:3002

## The Workaround

In `middleware.ts`, there's a flag `ENABLE_FIX` that's set to `false` by default. This demonstrates the bug.

Set `ENABLE_FIX = true` to enable the workaround:

```typescript
const ENABLE_FIX = true;
```

The workaround checks if the URL already contains a JWT token and skips rewriting if it does:

```typescript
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
```

After enabling the fix, the OpenGraph images will work correctly.
