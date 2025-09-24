import { NextResponse } from "next/server";

export async function GET() {
  // Placeholder: aggregate from DailyUsage
  return NextResponse.json({ day: new Date().toISOString(), generated: 0 });
}


