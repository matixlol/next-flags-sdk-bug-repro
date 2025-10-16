import { TEST_FLAG, FLAGS } from "@/lib/flags";

export default async function HomePage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const flagValue = await TEST_FLAG(code, FLAGS);

  return (
    <div style={{ padding: "2rem", fontFamily: "system-ui" }}>
      <h1>Flags SDK + OpenGraph Bug Reproduction</h1>
      <p>
        <strong>Current flag value:</strong> {flagValue}
      </p>
      <p>
        This is a minimal reproduction of a bug where the Flags SDK middleware
        causes Next.js OpenGraph images to 404.
      </p>
      <h2>Test Route</h2>
      <p>
        Navigate to{" "}
        <a href="/test-route" style={{ color: "blue" }}>
          /test-route
        </a>{" "}
        to see the bug in action.
      </p>
      <p>
        The test route has an OpenGraph image that should be accessible, but the
        middleware rewrites the URL twice, causing it to 404.
      </p>
    </div>
  );
}
