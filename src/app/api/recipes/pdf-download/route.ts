import { NextResponse } from "next/server";
import fs from "fs";
import { validateSigned } from "@/lib/pdf/storage";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const filePath = validateSigned(url);
  if (!filePath || !fs.existsSync(filePath)) {
    return NextResponse.json({ error: "expired" }, { status: 410 });
  }
  const buf = fs.readFileSync(filePath);
  return new NextResponse(buf, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": "inline; filename=receita.pdf",
    },
  });
}


