import { NextResponse } from "next/server";
import { getDraftSiteContent } from "@/src/lib/content/load";

export async function GET() {
  const content = await getDraftSiteContent();
  return new NextResponse(
    JSON.stringify(
      { version: 1, exportedAt: new Date().toISOString(), content },
      null,
      2,
    ),
    {
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Content-Disposition": "attachment; filename=portfolio-export.json",
      },
    },
  );
}
