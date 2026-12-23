import { NextResponse } from "next/server";
import { getPrisma } from "@/src/lib/db";

export async function GET() {
  if (!process.env.DATABASE_URL) {
    return NextResponse.json(
      { database: false, error: "PostgreSQL is not configured." },
      { status: 503 },
    );
  }
  try {
    await getPrisma().$queryRaw`SELECT 1`;
    return NextResponse.json({ database: true });
  } catch (error) {
    console.error("Portfolio database health check failed", error);
    return NextResponse.json(
      {
        database: false,
        error: "PostgreSQL is configured but cannot be reached.",
      },
      { status: 503 },
    );
  }
}
