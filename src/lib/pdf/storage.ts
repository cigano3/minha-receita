import fs from "fs";
import path from "path";
import crypto from "crypto";

const ROOT = path.join(process.cwd(), "storage", "pdfs");
export function ensureDirs() { fs.mkdirSync(ROOT, { recursive: true }); }
export function savePdfBuffer(buf: Buffer, recipeId: string) {
  ensureDirs();
  const name = `${recipeId}-${crypto.randomBytes(4).toString("hex")}.pdf`;
  const filePath = path.join(ROOT, name);
  fs.writeFileSync(filePath, buf);
  return filePath;
}
export function signPath(filePath: string) {
  const token = crypto.randomBytes(16).toString("hex");
  const expires = Date.now() + 60_000;
  return `/api/recipes/pdf-download?fp=${encodeURIComponent(filePath)}&t=${token}&e=${expires}`;
}
export function validateSigned(url: URL) {
  const fp = url.searchParams.get("fp"); const t = url.searchParams.get("t"); const e = Number(url.searchParams.get("e"));
  if (!fp || !t || !e || Date.now() > e) return null;
  return fp;
}
