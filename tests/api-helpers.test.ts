import { describe, expect, it } from "vitest";
import { z } from "zod";
import { parseJsonBody } from "@/src/lib/api/parse-json";
import { detectImageFormat } from "@/src/lib/media/upload";

describe("parseJsonBody", () => {
  const schema = z.object({ name: z.string().min(1) });

  it("returns parsed data for valid JSON matching the schema", async () => {
    const request = new Request("http://localhost/test", {
      method: "POST",
      body: JSON.stringify({ name: "Meklit" }),
    });
    const result = await parseJsonBody(request, schema);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data).toEqual({ name: "Meklit" });
    }
  });

  it("returns 400 with custom message on malformed JSON", async () => {
    const request = new Request("http://localhost/test", {
      method: "POST",
      body: "{bad json",
    });
    const result = await parseJsonBody(request, schema, {
      invalidJsonMessage: "Must be JSON.",
    });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.response.status).toBe(400);
      expect(await result.response.json()).toEqual({ error: "Must be JSON." });
    }
  });

  it("returns 400 with optional details on schema validation failure", async () => {
    const request = new Request("http://localhost/test", {
      method: "POST",
      body: JSON.stringify({ name: "" }),
    });
    const result = await parseJsonBody(request, schema, {
      validationErrorMessage: "Validation failed.",
      includeDetails: true,
    });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.response.status).toBe(400);
      const body = (await result.response.json()) as {
        error: string;
        details?: unknown;
      };
      expect(body.error).toBe("Validation failed.");
      expect(body.details).toBeDefined();
    }
  });
});

describe("detectImageFormat", () => {
  it("detects JPEG, PNG, and WebP magic bytes and rejects unknown bytes", () => {
    expect(detectImageFormat(new Uint8Array([0xff, 0xd8, 0xff, 0xe0]))).toBe(
      "jpeg",
    );
    expect(
      detectImageFormat(
        new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
      ),
    ).toBe("png");
    expect(
      detectImageFormat(
        new Uint8Array([
          0x52, 0x49, 0x46, 0x46, 0x00, 0x00, 0x00, 0x00, 0x57, 0x45, 0x42,
          0x50,
        ]),
      ),
    ).toBe("webp");
    expect(detectImageFormat(new Uint8Array([0x47, 0x49, 0x46, 0x38]))).toBe(
      null,
    );
  });
});
