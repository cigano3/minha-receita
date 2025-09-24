import crypto from "crypto";

export function makeForensicTag(userId: string, recipeId: string) {
  const secret = process.env.FORENSICS_SECRET ?? "secret";
  return crypto.createHmac("sha256", secret).update(userId + ":" + recipeId).digest("hex");
}


