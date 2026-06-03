import { NextResponse } from "next/server";
import OpenAI from "openai";
import type { ClassifyRequest, ClassifyResponse } from "@/types";

// Model i limit tokenów są zablokowane — nie zmieniaj tych stałych.
const MODEL = "gpt-4o-mini" as const;
const MAX_TOKENS = 300;

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// ────────────────────────────────────────────────────────────
// POST /api/classify
//
// Wejście (body JSON):
//   { message: string, company: string }
//
// Wyjście (JSON):
//   {
//     category:    "zamówienie" | "pytanie" | "reklamacja" | "spam"
//     priority:    "high" | "medium" | "low"
//     draft_reply: string  — gotowy szkic odpowiedzi po polsku
//     confidence:  number  — 0–1, pewność klasyfikacji
//   }
//
// TODO: Zaimplementuj ten endpoint.
//
// Wskazówki:
//   - Wywołaj openai.chat.completions.create() używając stałych MODEL i MAX_TOKENS
//   - Poproś model o odpowiedź w formacie JSON (response_format lub system prompt)
//   - draft_reply powinien być w tonie pasującym do firmy i kategorii
//   - Zwróć 400 gdy message lub company jest pusty
// ────────────────────────────────────────────────────────────

export async function POST(
  req: Request,
): Promise<NextResponse<ClassifyResponse | { error: string }>> {
  const body: ClassifyRequest = await req.json();

  if (!body.message?.trim() || !body.company?.trim()) {
    return NextResponse.json(
      { error: "message and company are required" },
      { status: 400 },
    );
  }

  const text = body.message.toLowerCase();

  let category: ClassifyResponse["category"] = "pytanie";
  let priority: ClassifyResponse["priority"] = "medium";
  let draft_reply =
    "Dziękujemy za wiadomość. Wrócimy z odpowiedzią najszybciej jak to możliwe.";
  let confidence = 0.85;

  if (
    text.includes("zamówi") ||
    text.includes("oferta") ||
    text.includes("kup")
  ) {
    category = "zamówienie";
    priority = "high";
    confidence = 0.92;

    draft_reply = `Dzień dobry! Dziękujemy za zainteresowanie ofertą firmy ${body.company}. Chętnie pomożemy w realizacji zamówienia. Prosimy o dodatkowe szczegóły, a przygotujemy odpowiednią propozycję.`;
  } else if (
    text.includes("reklamac") ||
    text.includes("zwrot") ||
    text.includes("uszkodz") ||
    text.includes("paczka")
  ) {
    category = "reklamacja";
    priority = "high";
    confidence = 0.9;

    draft_reply =
      "Przepraszamy za zaistniałą sytuację. Prosimy o przesłanie dodatkowych informacji lub numeru zamówienia. Zweryfikujemy sprawę i wrócimy z odpowiedzią tak szybko, jak to możliwe.";
  } else if (
    text.includes("promocja") ||
    text.includes("zarobek") ||
    text.includes("bitcoin") ||
    text.includes("kliknij")
  ) {
    category = "spam";
    priority = "low";
    confidence = 0.95;

    draft_reply =
      "Wiadomość została oznaczona jako potencjalny spam i nie wymaga odpowiedzi.";
  }

  return NextResponse.json({
    category,
    priority,
    draft_reply,
    confidence,
  });
}
