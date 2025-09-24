export async function verifyCaptcha(token: string) {
  const secret = process.env.HCAPTCHA_SECRET || "";
  if (!secret) return true; // allow in dev if not configured
  try {
    const res = await fetch("https://hcaptcha.com/siteverify", {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ secret, response: token }),
    });
    const data = (await res.json()) as { success?: boolean };
    return !!data.success;
  } catch {
    return false;
  }
}


