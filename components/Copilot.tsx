"use client";

import { useRef, useState, useEffect } from "react";
import { Send, Sparkles } from "lucide-react";
import { GapResult } from "@/lib/superModel";
import { answer, suggestedQuestions } from "@/lib/copilot";

interface Msg {
  role: "user" | "even";
  text: string;
  citations?: string[];
}

function renderText(text: string) {
  // lightweight **bold** + newline rendering
  return text.split("\n").map((line, i) => (
    <p key={i} className={i > 0 ? "mt-2" : ""}>
      {line.split(/(\*\*[^*]+\*\*)/g).map((part, j) =>
        part.startsWith("**") && part.endsWith("**") ? (
          <strong key={j} className="font-semibold text-ink">
            {part.slice(2, -2)}
          </strong>
        ) : (
          <span key={j}>{part}</span>
        )
      )}
    </p>
  ));
}

export function Copilot({ result }: { result: GapResult }) {
  const [msgs, setMsgs] = useState<Msg[]>([
    {
      role: "even",
      text: "I'm even — your financial copilot. Ask me anything about your gap and I'll answer from your own numbers, with the reasoning shown. What would you like to understand first?",
    },
  ]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [msgs, typing]);

  function ask(q: string) {
    if (!q.trim()) return;
    setMsgs((m) => [...m, { role: "user", text: q }]);
    setInput("");
    setTyping(true);
    // simulate the copilot "thinking"
    window.setTimeout(() => {
      const reply = answer(q, result);
      setMsgs((m) => [
        ...m,
        { role: "even", text: reply.text, citations: reply.citations },
      ]);
      setTyping(false);
    }, 550);
  }

  return (
    <div className="flex h-[600px] flex-col rounded-2xl border border-line bg-white/70">
      <div className="flex items-center gap-2 border-b border-line px-5 py-4">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-terra text-paper">
          <Sparkles className="h-4 w-4" />
        </span>
        <div>
          <div className="text-sm font-semibold leading-tight">even copilot</div>
          <div className="text-xs text-muted">grounded in your numbers</div>
        </div>
      </div>

      <div className="thin-scroll flex-1 space-y-4 overflow-y-auto px-5 py-5">
        {msgs.map((m, i) => (
          <div
            key={i}
            className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                m.role === "user"
                  ? "bg-ink text-paper"
                  : "bg-cream/70 text-ink"
              }`}
            >
              {renderText(m.text)}
              {m.citations && m.citations.length > 0 && (
                <div className="mt-2 border-t border-line pt-2">
                  {m.citations.map((c, j) => (
                    <p key={j} className="text-xs italic text-terra-dark">
                      ↳ {c}
                    </p>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
        {typing && (
          <div className="flex justify-start">
            <div className="flex gap-1 rounded-2xl bg-cream/70 px-4 py-3.5">
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  className="h-2 w-2 animate-bounce rounded-full bg-terra/60"
                  style={{ animationDelay: `${i * 0.15}s` }}
                />
              ))}
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      {/* suggested chips */}
      {msgs.length <= 1 && (
        <div className="flex flex-wrap gap-2 px-5 pb-3">
          {suggestedQuestions()
            .slice(0, 4)
            .map((q) => (
              <button
                key={q}
                onClick={() => ask(q)}
                className="rounded-full border border-line bg-paper px-3 py-1.5 text-xs text-muted transition-colors hover:border-terra hover:text-terra-dark"
              >
                {q}
              </button>
            ))}
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          ask(input);
        }}
        className="flex items-center gap-2 border-t border-line p-3"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about your gap…"
          className="flex-1 rounded-full border border-line bg-paper px-4 py-2.5 text-sm outline-none focus:border-terra"
        />
        <button
          type="submit"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-terra text-paper transition-colors hover:bg-terra-dark disabled:opacity-40"
          disabled={!input.trim()}
          aria-label="Send"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}
