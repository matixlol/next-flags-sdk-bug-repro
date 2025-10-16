import type { Metadata } from "next";
import { TEST_FLAG, FLAGS } from "@/lib/flags";
import OgImageDisplay from "./og-image-display";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "Test Route - Flags SDK Bug",
    description: "This page has an OpenGraph image that demonstrates the bug",
  };
}

export default async function TestRoutePage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const flagValue = await TEST_FLAG(code, FLAGS);

  return (
    <div style={{ padding: "2rem", fontFamily: "system-ui" }}>
      <h1>Test Route</h1>
      <p>
        <strong>Current flag value:</strong> {flagValue}
      </p>
      <h2>Bug Demonstration</h2>
      <p>
        This page has OpenGraph metadata configured. When you share this page
        (or inspect it with OpenGraph debuggers), Next.js will try to generate
        the OpenGraph image.
      </p>
      <h3>What happens:</h3>
      <ol>
        <li>
          Next.js generates the OpenGraph image URL:{" "}
          <code>{`/{JWT}/test-route/opengraph-image`}</code>
        </li>
        <li>
          The middleware intercepts this request and rewrites it to:{" "}
          <code>{`/{JWT}/{JWT}/test-route/opengraph-image`}</code>
        </li>
        <li>This double-JWT URL doesn't match any route, resulting in a 404</li>
      </ol>
      <h3>Generated OpenGraph Image URL:</h3>
      <OgImageDisplay />
      <p>
        <strong>What happens:</strong> When the browser requests this URL, the
        middleware intercepts it and rewrites it to:{" "}
        <code>{`/{JWT}/{JWT}/test-route/opengraph-image-[hash]`}</code> which
        404s.
      </p>
      <h3>Note about manual access:</h3>
      <p>
        Manually navigating to{" "}
        <a href="/test-route/opengraph-image" style={{ color: "blue" }}>
          /test-route/opengraph-image
        </a>{" "}
        works fine because the middleware rewrites it once to{" "}
        <code>{`/{JWT}/test-route/opengraph-image`}</code> which correctly maps
        to this page's OpenGraph image.
      </p>
      <p>
        The bug only occurs when Next.js <em>generates</em> the OG image URL in
        the page metadata, because that generated URL already includes the JWT
        from the first rewrite.
      </p>
      <p>
        <a href="/" style={{ color: "blue" }}>
          ← Back to home
        </a>
      </p>
    </div>
  );
}
