import { NextResponse } from "next/server";
import type { z } from "zod";

type ParseJsonOptions = {
  invalidJsonMessage?: string;
  validationErrorMessage?: string;
  includeDetails?: boolean;
};

/**
 * Parses and validates a JSON request body against a Zod schema,
 * returning either the typed payload or a 400 NextResponse.
 */
export async function parseJsonBody<T>(
  request: Request,
  schema: z.ZodType<T>,
  options: ParseJsonOptions = {},
): Promise<{ ok: true; data: T } | { ok: false; response: NextResponse }> {
  const {
    invalidJsonMessage = "Invalid JSON.",
    validationErrorMessage = "The request did not pass validation.",
    includeDetails = false,
  } = options;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return {
      ok: false,
      response: NextResponse.json(
        { error: invalidJsonMessage },
        { status: 400 },
      ),
    };
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return {
      ok: false,
      response: NextResponse.json(
        includeDetails
          ? {
              error: validationErrorMessage,
              details: parsed.error.flatten(),
            }
          : { error: validationErrorMessage },
        { status: 400 },
      ),
    };
  }

  return { ok: true, data: parsed.data };
}
