"use client";
import { signIn } from "next-auth/react";

export default function SignInPage() {
  return (
    <main className="mx-auto max-w-md px-4 py-12">
      <h1 className="text-2xl font-semibold">Entrar</h1>
      <div className="mt-6 grid gap-3">
        <button className="rounded bg-black px-4 py-2 text-white" onClick={() => signIn("google")}>Entrar com Google</button>
        <button className="rounded border px-4 py-2" onClick={() => signIn("email")}>Entrar por Email</button>
      </div>
    </main>
  );
}


