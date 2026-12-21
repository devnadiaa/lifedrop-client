"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { authClient } from "@/lib/auth-client";
import { apiRequest } from "@/lib/api";
import { toast } from "react-toastify";

type ContactMessage = {
  _id: string;
  name: string;
  email: string;
  image?: string;
  message: string;
  createdAt?: string;
};

type ContactMessagesResponse = {
  success: boolean;
  total: number;
  messages: ContactMessage[];
};

export default function ContactMessagesPage() {
  const { data: session, isPending } = authClient.useSession();

  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const loadMessages = async () => {
    try {
      setLoading(true);

      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        throw new Error("Authentication required.");
      }

      const result = await apiRequest<ContactMessagesResponse>(
        "/api/admin/contact-messages",
        {
          token,
          cache: "no-store",
        }
      );

      setMessages(result.messages || []);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not load contact messages."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isPending || !session?.user) return;

    loadMessages();
  }, [isPending, session]);

  const todayMessages = messages.filter((item) => {
    if (!item.createdAt) return false;

    return (
      new Date(item.createdAt).toDateString() === new Date().toDateString()
    );
  }).length;

  const filteredMessages = messages.filter((item) => {
    const searchValue = search.toLowerCase().trim();

    return (
      item.name?.toLowerCase().includes(searchValue) ||
      item.email?.toLowerCase().includes(searchValue) ||
      item.message?.toLowerCase().includes(searchValue)
    );
  });

  const formatDate = (date?: string) => {
    if (!date) return "Date unavailable";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Date unavailable";
    }

    return parsedDate.toLocaleString("en-BD", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  if (isPending || loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-red-100 border-t-[#C8102E]" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-7 pb-8">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#9F0D25] via-[#C8102E] to-[#E23B50] px-6 py-9 text-white shadow-xl shadow-red-900/10 sm:px-9 sm:py-11">
        <div className="absolute -right-12 -top-20 h-64 w-64 rounded-full border-[35px] border-white/10" />
        <div className="absolute -bottom-24 right-40 h-52 w-52 rounded-full bg-white/5" />

        <div className="relative z-10 max-w-2xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-red-50">
            <span className="h-2 w-2 rounded-full bg-green-300" />
            Admin Management
          </span>

          <h1 className="mt-5 text-3xl font-black tracking-tight sm:text-4xl">
            Contact Messages
          </h1>

          <p className="mt-3 max-w-xl text-sm leading-6 text-red-50 sm:text-base">
            View messages submitted through the LifeDrop contact form and stay
            connected with your community.
          </p>

          <div className="mt-6 flex flex-wrap gap-3 text-sm font-semibold">
            <span className="rounded-xl border border-white/20 bg-white/10 px-4 py-2.5">
              Total Messages: {messages.length}
            </span>
            <span className="rounded-xl border border-white/20 bg-white/10 px-4 py-2.5">
              Community Messages
            </span>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-gray-500">
              Total Messages
            </p>
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-50 text-xl text-[#C8102E]">
              ✉
            </span>
          </div>

          <p className="mt-4 text-3xl font-black text-gray-900">
            {messages.length}
          </p>

          <p className="mt-1 text-xs text-gray-400">
            All submitted contact messages
          </p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-gray-500">
              Today's Messages
            </p>
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-50 text-xl text-green-600">
              ◷
            </span>
          </div>

          <p className="mt-4 text-3xl font-black text-gray-900">
            {todayMessages}
          </p>

          <p className="mt-1 text-xs text-gray-400">
            Messages received today
          </p>
        </div>
      </section>

      <section className="overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-sm">
        <div className="border-b border-gray-100 px-5 py-5 sm:px-7">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-xl font-extrabold text-gray-900">
                Message Inbox
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Read messages submitted by visitors through the contact form.
              </p>
            </div>

            <span className="w-fit rounded-full bg-green-50 px-3 py-1.5 text-xs font-bold text-green-700">
              {messages.length} Total
            </span>
          </div>

          <div className="relative mt-6">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg text-gray-400">
              ⌕
            </span>

            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by name, email or message..."
              className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-11 pr-4 text-sm text-gray-700 outline-none transition focus:border-[#C8102E] focus:bg-white focus:ring-2 focus:ring-red-100"
            />
          </div>
        </div>

        <div className="flex items-center justify-between px-5 py-4 sm:px-7">
          <p className="text-sm font-semibold text-gray-700">
            Messages
            <span className="ml-2 rounded-lg bg-gray-100 px-2 py-1 text-xs text-gray-600">
              {filteredMessages.length}
            </span>
          </p>

          {search && (
            <button
              onClick={() => setSearch("")}
              className="text-xs font-bold text-[#C8102E] transition hover:text-red-800"
            >
              Clear search
            </button>
          )}
        </div>

        <div className="space-y-4 px-5 pb-6 sm:px-7">
          {filteredMessages.map((item) => (
            <article
              key={item._id}
              className="rounded-2xl border border-gray-100 bg-white p-5 transition hover:border-red-100 hover:bg-red-50/20 sm:p-6"
            >
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                <div className="flex min-w-0 items-center gap-3">
                  {item.image ? (
                    <Image
                      src={item.image}
                      alt={item.name}
                      width={48}
                      height={48}
                      unoptimized
                      className="h-12 w-12 shrink-0 rounded-full border border-gray-100 object-cover"
                    />
                  ) : (
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-red-50 text-lg font-black text-[#C8102E]">
                      {item.name?.charAt(0)?.toUpperCase() || "U"}
                    </div>
                  )}

                  <div className="min-w-0">
                    <h3 className="font-bold text-gray-900">
                      {item.name}
                    </h3>

                    <a
                      href={`mailto:${item.email}`}
                      className="mt-1 block break-all text-sm text-gray-500 transition hover:text-[#C8102E]"
                    >
                      {item.email}
                    </a>
                  </div>
                </div>

                <span className="w-fit shrink-0 rounded-lg bg-gray-100 px-3 py-2 text-xs font-semibold text-gray-500">
                  ◷ {formatDate(item.createdAt)}
                </span>
              </div>

              <div className="mt-5 rounded-xl bg-gray-50 p-4 sm:p-5">
                <p className="mb-2 text-xs font-bold uppercase tracking-wider text-gray-400">
                  Message
                </p>

                <p className="whitespace-pre-wrap break-words text-sm leading-7 text-gray-700">
                  {item.message}
                </p>
              </div>
            </article>
          ))}

          {filteredMessages.length === 0 && (
            <div className="py-16 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gray-100 text-2xl text-gray-400">
                ✉
              </div>

              <p className="mt-4 font-bold text-gray-700">
                {messages.length === 0
                  ? "No messages yet"
                  : "No matching messages"}
              </p>

              <p className="mt-1 text-sm text-gray-400">
                {messages.length === 0
                  ? "Contact form submissions will appear here."
                  : "Try searching with a different keyword."}
              </p>
            </div>
          )}
        </div>

        <div className="border-t border-gray-100 bg-gray-50/50 px-6 py-4">
          <p className="text-xs text-gray-500">
            Showing {filteredMessages.length} of {messages.length} contact
            messages
          </p>
        </div>
      </section>
    </div>
  );
}