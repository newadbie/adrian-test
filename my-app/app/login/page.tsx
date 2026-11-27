"use client";

import { FormEvent, useState } from "react";

export default function LoginPage() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsLoading(true);
    setError("");
    const response = await fetch("/api/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    if (!response.ok) {
      setError("Nieprawidłowe hasło.");
      setIsLoading(false);
      return;
    }
    const next = new URLSearchParams(window.location.search).get("next");
    window.location.assign(next || "/");
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-zinc-950 px-6 text-white">
      <form onSubmit={handleSubmit} className="w-full max-w-sm space-y-5 rounded-2xl border border-zinc-800 bg-zinc-900 p-8 shadow-2xl">
        <div>
          <h1 className="text-2xl font-semibold">Strona chroniona</h1>
          <p className="mt-2 text-sm text-zinc-400">Wpisz hasło, aby kontynuować.</p>
        </div>
        <input
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="Hasło"
          autoFocus
          required
          className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-3 outline-none focus:border-white"
        />
        {error && <p className="text-sm text-red-400">{error}</p>}
        <button disabled={isLoading} className="w-full rounded-lg bg-white px-4 py-3 font-medium text-black transition hover:bg-zinc-200 disabled:opacity-50">
          {isLoading ? "Sprawdzanie…" : "Wejdź"}
        </button>
      </form>
    </main>
  );
}
