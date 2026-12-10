import { SignJWT } from "jose";
import { NextResponse } from "next/server";

function key() {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret || secret.length < 32)
    throw new Error("Preview signing secret is not configured.");
  return new TextEncoder().encode(secret);
}

export async function POST(request: Request) {
  const token = await new SignJWT({ purpose: "portfolio-preview" })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject("admin")
    .setIssuedAt()
    .setExpirationTime("15m")
    .sign(key());
  const url = new URL("/api/preview", request.url);
  url.searchParams.set("token", token);
  return NextResponse.json({ url: url.toString(), expiresInSeconds: 900 });
}
