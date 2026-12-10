import { jwtVerify } from "jose";
import { draftMode } from "next/headers";
import { NextResponse } from "next/server";

function key() {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret || secret.length < 32)
    throw new Error("Preview signing secret is not configured.");
  return new TextEncoder().encode(secret);
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const token = url.searchParams.get("token");
  try {
    const { payload } = await jwtVerify(token ?? "", key(), {
      algorithms: ["HS256"],
    });
    if (payload.sub !== "admin" || payload.purpose !== "portfolio-preview")
      throw new Error("Invalid preview token");
    const draft = await draftMode();
    draft.enable();
    return NextResponse.redirect(new URL("/", request.url));
  } catch {
    return NextResponse.json(
      { error: "This preview link is invalid or expired." },
      { status: 401 },
    );
  }
}
