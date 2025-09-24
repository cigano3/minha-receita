import { NextResponse } from "next/server";
import PDFDocument from "pdfkit";
import { savePdfBuffer, signPath, validateSigned } from "@/lib/pdf/storage";
import prisma from "@/lib/db";

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({} as any));
  const title = body.title || "Receita";
  const data = body.data || {};
  const watermark = body.watermark || "Cozinhe Comigo";
  const forensic = body.forensic || "";
  const recipeId: string | undefined = body.recipeId;

  const doc = new PDFDocument();
  const chunks: Buffer[] = [];
  doc.on("data", (c) => chunks.push(Buffer.from(c)));
  const pagesize = { width: 612, height: 792 };

  doc.fontSize(20).text(title, { align: "left" });
  doc.moveDown();
  doc.fontSize(12).text(JSON.stringify(data, null, 2));

  // watermark
  doc.save();
  doc.fontSize(50).fillOpacity(0.1).text(watermark, 100, pagesize.height / 2, { angle: 45 });
  doc.restore();

  // forensic footer
  doc.moveDown();
  doc.fontSize(8).fillOpacity(1).text(`Forensic: ${forensic}`, { align: "left" });

  doc.end();
  await new Promise((r) => doc.on("end", r));
  const buffer = Buffer.concat(chunks);

  const filePath = savePdfBuffer(buffer, recipeId || "anon");
  if (recipeId) {
    await prisma.recipe.update({ where: { id: recipeId }, data: { pdfPath: filePath } });
  }
  const signedUrl = signPath(filePath);
  return NextResponse.json({ ok: true, url: signedUrl });
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  const fp = validateSigned(url);
  if (!fp) return new NextResponse("invalid", { status: 400 });
  try {
    const data = await import("fs/promises");
    const buf = await data.readFile(fp);
    return new Response(buf, { headers: { "content-type": "application/pdf" } });
  } catch {
    return new NextResponse("not_found", { status: 404 });
  }
}


