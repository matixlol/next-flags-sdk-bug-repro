import type {
  FlagOptionType,
  ReadonlyHeaders,
  ReadonlyRequestCookies,
} from "flags";
import { dedupe, flag } from "flags/next";
import murmurHash3 from "murmurhash3js";
import { nanoid } from "nanoid";
import type { NextRequest } from "next/server";

type Entities = {
  visitor: { id: string } | undefined;
};

const generateId = dedupe(async () => nanoid());

export const getOrGenerateVisitorId = async (
  cookies: ReadonlyRequestCookies | NextRequest["cookies"],
  headers: ReadonlyHeaders | NextRequest["headers"]
) => {
  const cookieVisitorId = cookies.get("visitor-id")?.value;
  if (cookieVisitorId) return cookieVisitorId;

  const headerVisitorId = headers.get("x-visitor-id");
  if (headerVisitorId) return headerVisitorId;

  return generateId();
};

const identify = dedupe(
  async ({
    cookies,
    headers,
  }: {
    cookies: ReadonlyRequestCookies;
    headers: ReadonlyHeaders;
  }): Promise<Entities> => {
    const visitorId = await getOrGenerateVisitorId(cookies, headers);
    return { visitor: visitorId ? { id: visitorId } : undefined };
  }
);

const generateFlag = ({
  key,
  description,
  options,
}: {
  key: string;
  description: string;
  options: FlagOptionType[];
}) => {
  return flag({
    key,
    description,
    options,
    identify,
    decide({ entities }) {
      if (!entities?.visitor) return undefined;

      const visitorId = entities.visitor.id;
      const hashedVisitorId = murmurHash3.x86.hash32(visitorId, 0);
      const index = hashedVisitorId % options.length;
      return options[index].value;
    },
  });
};

export const TEST_FLAG = generateFlag({
  key: "test-flag",
  description: "Test Flag",
  options: [
    { value: "test-flag-baseline", label: "Baseline" },
    { value: "test-flag-variant", label: "Variant" },
  ],
});

export const FLAGS = [TEST_FLAG] as const;
