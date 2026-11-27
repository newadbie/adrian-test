"use client";

import { FormEvent, useEffect, useRef, useState } from "react";

type Message = {
  role: "user" | "assistant";
  content: string;
};

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [isHydrated, setIsHydrated] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      const savedMessages = window.localStorage.getItem("chat-messages");
      if (savedMessages) {
        try {
          setMessages(JSON.parse(savedMessages) as Message[]);
        } catch {
          window.localStorage.removeItem("chat-messages");
        }
      }
      setIsHydrated(true);
    }, 0);
    return () => window.clearTimeout(timeoutId);
  }, []);

  useEffect(() => {
    if (isHydrated) window.localStorage.setItem("chat-messages", JSON.stringify(messages));
  }, [isHydrated, messages]);

  useEffect(() => {
    if (!isLoading) inputRef.current?.focus();
  }, [isLoading]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const content = input.trim();
    if (!content || isLoading) return;

    const nextMessages = [...messages, { role: "user" as const, content }];
    setMessages(nextMessages);
    setInput("");
    setError("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: nextMessages }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Nie udało się uzyskać odpowiedzi.");
      setMessages([...nextMessages, { role: "assistant", content: data.message }]);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Wystąpił błąd.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen flex-col bg-zinc-950 text-zinc-100">
      <header className="border-b border-zinc-800 px-6 py-4">
        <div className="mx-auto flex max-w-3xl items-center justify-between">
          <div>
            <h1 className="text-lg font-semibold">Własny chat AI</h1>
            <p className="text-xs text-zinc-500">Chroniony dostępem do strony</p>
          </div>
          <span className="rounded-full border border-emerald-900 bg-emerald-950/50 px-3 py-1 text-xs text-emerald-400">OpenAI API</span>
        </div>
      </header>

      <section className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-4 py-8">
        <div className="flex-1 space-y-6">
          {messages.length === 0 && (
            <div className="flex min-h-[45vh] items-center justify-center text-center">
              <div>
                <h2 className="text-3xl font-semibold">W czym mogę pomóc?</h2>
                <p className="mt-3 text-zinc-500">Napisz wiadomość, aby rozpocząć rozmowę.</p>
              </div>
            </div>
          )}
          {messages.map((message, index) => (
            <div key={`${message.role}-${index}`} className={message.role === "user" ? "ml-auto max-w-[85%] rounded-2xl bg-zinc-800 px-4 py-3" : "max-w-[85%] whitespace-pre-wrap leading-7 text-zinc-200"}>
              {message.content}
            </div>
          ))}
          {isLoading && <div className="text-zinc-500">Piszę…</div>}
        </div>

        <form onSubmit={handleSubmit} className="mt-8">
          {error && <p className="mb-3 text-sm text-red-400">{error}</p>}
          <div className="flex items-end gap-3 rounded-2xl border border-zinc-700 bg-zinc-900 p-3 shadow-lg">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  event.currentTarget.form?.requestSubmit();
                }
              }}
              placeholder="Napisz wiadomość…"
              rows={1}
              autoFocus
              className="max-h-40 min-h-12 flex-1 resize-none bg-transparent px-2 py-3 outline-none placeholder:text-zinc-600"
              disabled={isLoading}
            />
            <button type="submit" disabled={isLoading || !input.trim()} className="rounded-xl bg-white px-4 py-3 font-medium text-black transition hover:bg-zinc-200 disabled:cursor-not-allowed disabled:opacity-40">Wyślij</button>
          </div>
          <p className="mt-3 text-center text-xs text-zinc-600">Enter wysyła wiadomość · Shift+Enter dodaje nową linię</p>
        </form>
      </section>
    </main>
  );
}
