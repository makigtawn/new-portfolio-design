import { NextResponse } from "next/server";

export function GET() {
  return NextResponse.json({ database: Boolean(process.env.DATABASE_URL) });
}
