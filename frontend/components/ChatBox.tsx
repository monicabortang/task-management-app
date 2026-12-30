"use client";

import { useState, type FormEvent } from "react";

import { api } from "@/lib/api";

type Message = { id: number; from: "user" | "bot" | "error"; text: string };

const EXAMPLES = [
  "Tampilkan semua task yang belum selesai",
  "Berapa jumlah task yang sudah selesai?",
  "Tugas apa saja yang deadlinenya hari ini?",
];

const MESSAGE_STYLE: Record<Message["from"], string> = {
  user: "ml-auto bg-blue-600 text-white",
  bot: "bg-slate-100 text-slate-900",
  error: "bg-red-50 text-red-700",
};

export default function ChatBox() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);

  function addMessage(from: Message["from"], text: string) {
    setMessages((current) => [...current, { id: current.length, from, text }]);
  }

  async function send(text: string) {
    if (!text.trim() || loading) return;
    addMessage("user", text.trim());
    setQuestion("");
    setLoading(true);
    try {
      const { answer } = await api.askChat(text.trim());
      addMessage("bot", answer);
    } catch (err) {
      addMessage("error", err instanceof Error ? err.message : "Chatbot gagal");
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    send(question);
  }

  return (
    <section
      aria-labelledby="chat-title"
      className="space-y-4 rounded-lg bg-white p-4 shadow sm:p-6"
    >
      <h2 id="chat-title" className="text-lg font-semibold text-slate-900">
        Tanya soal task
      </h2>
      <div className="flex flex-wrap gap-2">
        {EXAMPLES.map((example) => (
          <button
            key={example}
            onClick={() => send(example)}
            disabled={loading}
            className="rounded-md border border-slate-300 px-3 py-1 text-sm text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            {example}
          </button>
        ))}
      </div>
      <div aria-live="polite" className="max-h-80 space-y-2 overflow-y-auto">
        {messages.map((message) => (
          <p
            key={message.id}
            className={`w-fit max-w-[85%] whitespace-pre-wrap break-words rounded-lg px-3 py-2 text-sm ${MESSAGE_STYLE[message.from]}`}
          >
            {message.text}
          </p>
        ))}
        {loading && <p className="text-sm text-slate-500">Mencari jawaban...</p>}
      </div>
      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          aria-label="Pertanyaan"
          placeholder="Contoh: Siapa assignee dari task Siapkan database?"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          maxLength={500}
          className="min-w-0 flex-1 rounded-md border border-slate-300 px-3 py-2 text-slate-900"
        />
        <button
          disabled={loading || !question.trim()}
          className="rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
        >
          Kirim
        </button>
      </form>
    </section>
  );
}
