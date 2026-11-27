import { NextResponse } from "next/server";
import { createOpenAI } from "@ai-sdk/openai";
import { generateText } from "ai";

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

export async function POST(request: Request) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "Brak OPENAI_API_KEY w konfiguracji serwera." }, { status: 500 });
  }

  const body = await request.json().catch(() => null);
  const messages = Array.isArray(body?.messages) ? body.messages : [];
  const validMessages = messages
    .filter((message: ChatMessage) => (message.role === "user" || message.role === "assistant") && typeof message.content === "string")
    .slice(-20)
    .map((message: ChatMessage) => ({ role: message.role, content: message.content.slice(0, 12000) }));

  if (!validMessages.length) {
    return NextResponse.json({ error: "Wiadomość nie może być pusta." }, { status: 400 });
  }

  try {
    const openai = createOpenAI({ apiKey });
    const result = await generateText({
      model: openai.responses(process.env.OPENAI_MODEL || "gpt-5.5"),
      system: "Odpowiadaj zawsze po polsku. Pisz jasno, naturalnie i konkretnie. Zachowuj kontekst całej rozmowy oraz uwzględniaj wcześniejsze wiadomości użytkownika.",
      messages: validMessages,
    });
    return NextResponse.json({ message: result.text || "Model nie zwrócił tekstu." });
  } catch (error) {
    const message = error instanceof Error ? error.message : "OpenAI API zwróciło błąd.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
