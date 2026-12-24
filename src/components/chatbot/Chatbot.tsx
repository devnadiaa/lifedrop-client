"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { authClient } from "@/lib/auth-client";

type Message = {
  role: "user" | "assistant";
  text: string;
};

const INITIAL_MESSAGE: Message = {
  role: "assistant",
  text: "Hello! Welcome to LifeDrop AI Assistant. ❤️\n\nI'm here to help you with blood donation and the LifeDrop application. You can ask me anything in English or বাংলা.",
};

const suggestions = [
  "How can I become a volunteer?",
  "How do I create a donation request?",
  "রক্ত দেওয়ার আগে কী করতে হবে?",
];

function Icon({
  name,
  size = 18,
}: {
  name: string;
  size?: number;
}) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };

  if (name === "plus") {
    return (
      <svg {...common}>
        <path d="M12 5v14M5 12h14" />
      </svg>
    );
  }

  if (name === "refresh") {
    return (
      <svg {...common}>
        <path d="M20 7v5h-5M4 17v-5h5" />
        <path d="M5.6 9A7 7 0 0 1 18 6l2 6M4 12l2 6a7 7 0 0 0 12.4-3" />
      </svg>
    );
  }

  if (name === "close") {
    return (
      <svg {...common}>
        <path d="m18 6-12 12M6 6l12 12" />
      </svg>
    );
  }

  if (name === "send") {
    return (
      <svg {...common}>
        <path d="m22 2-7 20-4-9-9-4Z" />
        <path d="M22 2 11 13" />
      </svg>
    );
  }

  if (name === "message") {
    return (
      <svg {...common}>
        <path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8A8.5 8.5 0 0 1 8.7 3.9a8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8z" />
      </svg>
    );
  }

  return null;
}

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    INITIAL_MESSAGE,
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, loading]);

  useEffect(() => {
    if (isOpen) {
      inputRef.current?.focus();
    }
  }, [isOpen]);

  const startNewChat = () => {
    if (loading) return;

    setMessages([{ ...INITIAL_MESSAGE }]);
    setInput("");
  };

  const refreshChat = () => {
    if (loading) return;

    setMessages([{ ...INITIAL_MESSAGE }]);
    setInput("");
  };

  const sendMessage = async (
    event?: FormEvent,
    text?: string
  ) => {
    event?.preventDefault();

    const message = (text || input).trim();

    if (!message || loading) return;

    setMessages((previous) => [
      ...previous,
      { role: "user", text: message },
    ]);

    setInput("");
    setLoading(true);

    try {
      const sessionResult = await authClient.getSession();

      let token: string | undefined;

      if (sessionResult.data?.user) {
        const tokenResult = await authClient.token();

        if (
          tokenResult.error ||
          !tokenResult.data?.token
        ) {
          throw new Error(
            "Unable to retrieve authentication token"
          );
        }

        token = tokenResult.data.token;
      }

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/ai/chat`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
            ...(token
              ? { Authorization: `Bearer ${token}` }
              : {}),
          },
          body: JSON.stringify({ message }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Something went wrong"
        );
      }

      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          text: data.reply,
        },
      ]);
    } catch {
      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          text: "Sorry! LifeDrop AI is temporarily unavailable. Please try again.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen((previous) => !previous)}
        aria-label="Toggle LifeDrop AI Assistant"
        className="fixed bottom-6 right-6 z-[100] flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-[#E63946] to-[#A50D25] text-white shadow-[0_12px_35px_rgba(200,16,46,0.4)] transition-all duration-300 hover:scale-110 hover:shadow-[0_15px_40px_rgba(200,16,46,0.5)]"
      >
        {isOpen ? (
          <Icon name="close" size={27} />
        ) : (
          <Icon name="message" size={29} />
        )}
      </button>

      {isOpen && (
        <section className="fixed bottom-24 right-4 z-[100] flex h-[min(680px,calc(100dvh-130px))] w-[min(420px,calc(100vw-32px))] flex-col overflow-hidden rounded-[26px] border border-gray-200 bg-white shadow-[0_25px_80px_rgba(0,0,0,0.2)] dark:border-[#393939] dark:bg-[#171717]">

          <header className="relative overflow-hidden bg-gradient-to-br from-[#A50D25] via-[#C8102E] to-[#E63946] px-5 pb-5 pt-5 text-white">
            <div className="absolute -right-12 -top-16 h-40 w-40 rounded-full border-[25px] border-white/10" />
            <div className="absolute -bottom-16 right-20 h-32 w-32 rounded-full bg-white/5" />

            <div className="relative flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/20 bg-white/15 text-2xl shadow-inner">
                  ❤️
                </div>

                <div>
                  <h2 className="text-base font-bold tracking-tight">
                    LifeDrop AI
                  </h2>

                  <div className="mt-1 flex items-center gap-1.5 text-[11px] text-white/85">
                    <span className="h-2 w-2 rounded-full bg-green-300 shadow-[0_0_8px_rgba(134,239,172,0.8)]" />
                    Your Blood Donation Assistant
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close chatbot"
                className="rounded-xl p-2 text-white/90 transition hover:bg-white/15 hover:text-white"
              >
                <Icon name="close" size={21} />
              </button>
            </div>

            <div className="relative mt-5 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={startNewChat}
                disabled={loading}
                className="flex items-center gap-2 rounded-xl border border-white/25 bg-white/15 px-3 py-2 text-xs font-semibold transition hover:bg-white/25 disabled:opacity-40"
              >
                <Icon name="plus" size={15} />
                New Chat
              </button>

              <button
                type="button"
                onClick={refreshChat}
                disabled={loading}
                className="flex items-center gap-2 rounded-xl border border-white/25 bg-white/15 px-3 py-2 text-xs font-semibold transition hover:bg-white/25 disabled:opacity-40"
              >
                <Icon name="refresh" size={15} />
                Refresh
              </button>
            </div>
          </header>

          <div className="flex items-center gap-2 border-b border-red-100 bg-red-50/80 px-5 py-3 text-[11px] font-medium text-[#A50D25] dark:border-[#49232a] dark:bg-[#29191d] dark:text-red-200">
            <span className="h-2 w-2 rounded-full bg-green-500" />
            Ask anything about Blood Donation & LifeDrop
          </div>

          <div className="flex-1 space-y-5 overflow-y-auto bg-[#fafafa] px-4 py-5 dark:bg-[#111111]">
            <div className="text-center">
              <span className="rounded-full border border-gray-200 bg-white px-3 py-1 text-[10px] font-medium text-gray-400 dark:border-[#333] dark:bg-[#202020] dark:text-gray-500">
                LifeDrop AI Assistant
              </span>
            </div>

            {messages.map((message, index) => (
              <div
                key={index}
                className={`flex items-end gap-2 ${
                  message.role === "user"
                    ? "justify-end"
                    : "justify-start"
                }`}
              >
                {message.role === "assistant" && (
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#E63946] to-[#A50D25] text-sm text-white shadow-sm">
                    ❤️
                  </div>
                )}

                <div
                  className={`max-w-[82%] whitespace-pre-wrap break-words rounded-2xl px-4 py-3 text-[13px] leading-6 ${
                    message.role === "user"
                      ? "rounded-br-md bg-gradient-to-br from-[#C8102E] to-[#A50D25] text-white shadow-md shadow-red-900/10"
                      : "rounded-bl-md border border-gray-100 bg-white text-gray-700 shadow-sm dark:border-[#333] dark:bg-[#222222] dark:text-gray-200"
                  }`}
                >
                  {message.text}
                </div>
              </div>
            ))}

            {messages.length === 1 && (
              <div className="space-y-3 pt-2">
                <p className="px-1 text-[10px] font-bold tracking-[0.15em] text-gray-400 dark:text-gray-500">
                  SUGGESTED QUESTIONS
                </p>

                {suggestions.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    disabled={loading}
                    onClick={() =>
                      sendMessage(undefined, suggestion)
                    }
                    className="group flex w-full items-center justify-between gap-3 rounded-xl border border-gray-200 bg-white px-4 py-3 text-left text-xs font-medium text-gray-600 transition-all hover:border-[#C8102E] hover:bg-red-50 hover:text-[#C8102E] dark:border-[#333] dark:bg-[#202020] dark:text-gray-300 dark:hover:border-[#C8102E] dark:hover:bg-[#30191e]"
                  >
                    <span>{suggestion}</span>
                    <span className="text-gray-300 transition group-hover:translate-x-1 group-hover:text-[#C8102E]">
                      →
                    </span>
                  </button>
                ))}
              </div>
            )}

            {loading && (
              <div className="flex items-end gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-[#E63946] to-[#A50D25] text-sm text-white">
                  ❤️
                </div>

                <div className="flex items-center gap-1 rounded-2xl rounded-bl-md border border-gray-100 bg-white px-4 py-4 shadow-sm dark:border-[#333] dark:bg-[#222]">
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#C8102E]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#C8102E] [animation-delay:150ms]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#C8102E] [animation-delay:300ms]" />
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          <form
            onSubmit={sendMessage}
            className="border-t border-gray-100 bg-white p-4 dark:border-[#333] dark:bg-[#191919]"
          >
            <div className="flex items-center gap-2 rounded-2xl border border-gray-200 bg-gray-50 p-1.5 transition focus-within:border-[#C8102E] focus-within:ring-2 focus-within:ring-red-100 dark:border-[#383838] dark:bg-[#242424] dark:focus-within:ring-red-950">
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(event) =>
                  setInput(event.target.value)
                }
                placeholder="Ask your question..."
                maxLength={1000}
                disabled={loading}
                className="min-w-0 flex-1 bg-transparent px-3 py-2.5 text-[13px] text-gray-800 outline-none placeholder:text-gray-400 disabled:opacity-50 dark:text-white"
              />

              <button
                type="submit"
                disabled={loading || !input.trim()}
                aria-label="Send message"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#E63946] to-[#A50D25] text-white shadow-md shadow-red-900/20 transition hover:scale-105 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Icon name="send" size={17} />
              </button>
            </div>

            <p className="mt-3 text-center text-[10px] leading-4 text-gray-400 dark:text-gray-500">
              AI responses are informational. Consult a healthcare professional for personal medical advice.
            </p>
          </form>
        </section>
      )}
    </>
  );
}