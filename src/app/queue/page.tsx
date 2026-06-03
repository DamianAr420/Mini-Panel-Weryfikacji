"use client";

import { useState } from "react";
import type { QueueItem, MessageStatus, MessageCategory } from "@/types";

// ────────────────────────────────────────────────────────────
// Dane przykładowe — pozwalają zobaczyć jak wygląda gotowy UI
// zanim zaimplementujesz endpoint /api/classify.
// Możesz je zastąpić lub rozszerzyć według potrzeb.
// ────────────────────────────────────────────────────────────
const SEED_ITEMS: QueueItem[] = [
  {
    id: "1",
    message:
      "Dzień dobry, chciałbym zamówić 50 sztuk produktu X. Czy możliwy jest rabat przy takiej ilości?",
    company: "Sklep meblowy Premium",
    category: "zamówienie",
    priority: "high",
    draft_reply:
      "Dzień dobry! Dziękujemy za zainteresowanie naszą ofertą. Przy zamówieniu 50 sztuk produktu X przysługuje rabat 15%. Czy mogę poprosić o dane do wyceny?",
    confidence: 0.94,
    status: "pending",
    created_at: new Date().toISOString(),
  },
  {
    id: "2",
    message: "Kiedy przyjedzie moja paczka? Zamówiłam tydzień temu i nic.",
    company: "Sklep meblowy Premium",
    category: "reklamacja",
    priority: "high",
    draft_reply:
      "Przepraszamy za niedogodności. Proszę o numer zamówienia — sprawdzimy status wysyłki i wrócimy do Pani w ciągu 2 godzin.",
    confidence: 0.91,
    status: "pending",
    created_at: new Date(Date.now() - 120_000).toISOString(),
  },
  {
    id: "3",
    message: "Jakie są godziny otwarcia w weekend?",
    company: "Sklep meblowy Premium",
    category: "pytanie",
    priority: "low",
    draft_reply:
      "Jesteśmy otwarci w soboty w godz. 10:00–18:00. W niedziele sklep jest nieczynny.",
    confidence: 0.98,
    status: "pending",
    created_at: new Date(Date.now() - 300_000).toISOString(),
  },
];

// ────────────────────────────────────────────────────────────
// Kolory etykiet — możesz dostosować
// ────────────────────────────────────────────────────────────
const CATEGORY_STYLES: Record<MessageCategory, string> = {
  zamówienie: "bg-emerald-900/40 text-emerald-400 border border-emerald-700/40",
  pytanie: "bg-blue-900/40 text-blue-400 border border-blue-700/40",
  reklamacja: "bg-red-900/40 text-red-400 border border-red-700/40",
  spam: "bg-zinc-800 text-zinc-500 border border-zinc-700",
};

const PRIORITY_DOT: Record<string, string> = {
  high: "bg-red-400",
  medium: "bg-amber-400",
  low: "bg-zinc-500",
};

// ────────────────────────────────────────────────────────────
// QueuePage — główny komponent
//
// TODO (krok 2): Zaimplementuj kolejkę weryfikacji.
//
// Minimalne wymagania:
//   ✅ Lista wiadomości z oryginałem + draft AI
//   ✅ Przyciski: Zatwierdź / Edytuj / Odrzuć
//   ✅ Zmiana statusu (pending → approved / rejected)
//   ✅ Filtrowanie po kategorii
//
// SEED_ITEMS powyżej pokazują oczekiwaną strukturę danych.
// Możesz też podłączyć formularz który wywołuje POST /api/classify
// i dodaje wynik do kolejki — to dobry punkt na własną funkcję (krok 3).
// ────────────────────────────────────────────────────────────

export default function QueuePage() {
  const [items, setItems] = useState<QueueItem[]>(SEED_ITEMS);
  const [filter, setFilter] = useState<MessageCategory | "all">("all");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editedReply, setEditedReply] = useState("");
  const [newMessage, setNewMessage] = useState("");
  const [newCompany, setNewCompany] = useState("");
  const [loading, setLoading] = useState(false);

  // TODO: Zaimplementuj logikę akcji
  function handleAction(id: string, action: MessageStatus) {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              status: action,
            }
          : item,
      ),
    );

    if (editingId === id) {
      setEditingId(null);
      setEditedReply("");
    }
  }

  // TODO: Zaimplementuj edycję draft_reply
  function handleEditReply(id: string, newReply: string) {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              draft_reply: newReply,
            }
          : item,
      ),
    );
  }

  // Funkcja dodawania wiadomości — wywołuje endpoint /api/classify i dodaje nowy element do kolejki
  async function handleAddMessage() {
    if (!newMessage.trim() || !newCompany.trim()) return;

    try {
      setLoading(true);

      const response = await fetch("/api/classify", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: newMessage,
          company: newCompany,
        }),
      });

      const result = await response.json();

      const newItem: QueueItem = {
        id: crypto.randomUUID(),
        message: newMessage,
        company: newCompany,
        status: "pending",
        created_at: new Date().toISOString(),
        ...result,
      };

      setItems((prev) => [newItem, ...prev]);

      setNewMessage("");
      setNewCompany("");
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  const visible =
    filter === "all" ? items : items.filter((i) => i.category === filter);
  const pending = items.filter((i) => i.status === "pending").length;
  const approved = items.filter((i) => i.status === "approved").length;
  const rejected = items.filter((i) => i.status === "rejected").length;

  return (
    <main className="min-h-screen p-8 max-w-4xl mx-auto">
      {/* ── Header ─────────────────────────── */}
      <div className="mb-8">
        <p className="text-xs uppercase tracking-widest text-zinc-500 mb-1">
          Cliqy Studio
        </p>
        <h1 className="text-2xl font-bold text-zinc-100">Panel weryfikacji</h1>
        <p className="text-zinc-400 mt-1 text-sm">
          {pending} oczekujących · {items.length} łącznie · {approved}{" "}
          zatwierdzonych · {rejected} odrzuconych
        </p>
      </div>

      {/* ── Formularz dodawania wiadomości ─────────────────────────── */}
      <div className="mb-8 rounded-xl border border-zinc-800 p-4 bg-zinc-900/40">
        <h2 className="text-sm font-semibold text-zinc-200 mb-4">
          Dodaj nową wiadomość
        </h2>

        <div className="flex flex-col gap-3">
          <input
            value={newCompany}
            onChange={(e) => setNewCompany(e.target.value)}
            placeholder="Nazwa firmy"
            className="rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm"
          />

          <textarea
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Treść wiadomości klienta"
            rows={4}
            className="rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm"
          />

          <button
            onClick={handleAddMessage}
            disabled={loading}
            className="self-start px-4 py-2 rounded-lg bg-white text-black text-sm font-medium disabled:opacity-50"
          >
            {loading ? "Analizuję..." : "Dodaj do kolejki"}
          </button>
        </div>
      </div>

      {/* ── Filtr kategorii ────────────────── */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {(["all", "zamówienie", "pytanie", "reklamacja", "spam"] as const).map(
          (cat) => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                filter === cat
                  ? "bg-white text-black"
                  : "bg-zinc-800 text-zinc-400 hover:bg-zinc-700"
              }`}
            >
              {cat === "all" ? "Wszystkie" : cat}
            </button>
          ),
        )}
      </div>

      {/* ── Lista elementów ────────────────── */}
      <div className="flex flex-col gap-4">
        {visible.length === 0 && (
          <p className="text-zinc-500 text-sm py-12 text-center">
            Brak elementów w tej kategorii.
          </p>
        )}

        {visible.map((item) => (
          <article
            key={item.id}
            className={`rounded-xl border p-5 transition-opacity ${
              item.status !== "pending" ? "opacity-50" : ""
            }`}
            style={{ background: "var(--card)", borderColor: "var(--border)" }}
          >
            {/* Nagłówek karty */}
            <div className="flex items-start justify-between gap-4 mb-3">
              <div className="flex items-center gap-2 flex-wrap">
                <span
                  className={`text-xs px-2 py-0.5 rounded-full font-medium ${CATEGORY_STYLES[item.category]}`}
                >
                  {item.category}
                </span>
                <span className="flex items-center gap-1 text-xs text-zinc-500">
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${PRIORITY_DOT[item.priority]}`}
                  />
                  {item.priority}
                </span>
                <span className="text-xs text-zinc-600">{item.company}</span>
              </div>
              <span className="text-xs text-zinc-600 shrink-0">
                {new Date(item.created_at).toLocaleTimeString("pl-PL", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
            </div>

            {/* Wiadomość klienta */}
            <div className="mb-3">
              <p className="text-xs text-zinc-500 uppercase tracking-wider mb-1">
                Wiadomość
              </p>
              <p className="text-sm text-zinc-200">{item.message}</p>
            </div>

            {/* Draft AI */}
            <div className="mb-4 p-3 rounded-lg bg-zinc-900/60 border border-zinc-800">
              <p className="text-xs text-zinc-500 uppercase tracking-wider mb-1">
                Draft AI · {Math.round(item.confidence * 100)}% pewności
              </p>
              {/* TODO: Zamień na <textarea> z edycją */}
              {editingId === item.id ? (
                <textarea
                  value={editedReply}
                  onChange={(e) => setEditedReply(e.target.value)}
                  className="w-full bg-zinc-800 border border-zinc-700 rounded p-2 text-sm text-zinc-200"
                  rows={4}
                />
              ) : (
                <p className="text-sm text-zinc-300">{item.draft_reply}</p>
              )}
            </div>

            {/* Akcje */}
            {item.status === "pending" && (
              <div className="flex gap-2">
                {/* TODO: Podłącz do handleAction */}
                <button
                  disabled={editingId === item.id}
                  onClick={() => handleAction(item.id, "approved")}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium bg-emerald-900/40 text-emerald-400 border border-emerald-700/40 hover:bg-emerald-800/50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  ✅ Zatwierdź
                </button>
                <button
                  onClick={() => {
                    if (editingId === item.id) {
                      handleEditReply(item.id, editedReply);
                      setEditingId(null);
                      setEditedReply("");
                    } else {
                      setEditingId(item.id);
                      setEditedReply(item.draft_reply);
                    }
                  }}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium bg-zinc-800 text-zinc-300 border border-zinc-700 hover:bg-zinc-700 transition-colors"
                >
                  {editingId === item.id ? "💾 Zapisz" : "✏️ Edytuj"}
                </button>
                <button
                  disabled={editingId === item.id}
                  onClick={() => handleAction(item.id, "rejected")}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium bg-red-900/40 text-red-400 border border-red-700/40 hover:bg-red-800/50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  ❌ Odrzuć
                </button>
              </div>
            )}

            {item.status !== "pending" && (
              <p className="text-xs text-zinc-600 italic">
                {item.status === "approved"
                  ? "✅ Zatwierdzone"
                  : "❌ Odrzucone"}
              </p>
            )}
          </article>
        ))}
      </div>
    </main>
  );
}
