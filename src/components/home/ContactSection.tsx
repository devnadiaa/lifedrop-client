"use client";

import { useState, type FormEvent } from "react";
import { apiRequest } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { toast } from "react-toastify";

export default function ContactSection() {
  const { data: session } = authClient.useSession();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (loading) return;

    setLoading(true);

    try {
      await apiRequest("/api/contact", {
        method: "POST",
        body: JSON.stringify({
          name,
          email,
          message,
          image: session?.user?.image || "",
        }),
      });

      toast.success("Your message has been submitted successfully!");

      setName("");
      setEmail("");
      setMessage("");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to submit your message."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section
      id="contact"
      className="bg-[#FFF8F9] px-6 py-24 transition-colors duration-300 dark:bg-[#181818]"
    >
      <div className="mx-auto grid max-w-7xl gap-14 lg:grid-cols-2">
        <div>
          <span className="text-sm font-bold uppercase tracking-widest text-[#C8102E] dark:text-red-400">
            Get In Touch
          </span>

          <h2 className="mt-4 text-4xl font-extrabold text-[#252525] dark:text-white">
            Let's Connect &
            <span className="text-[#C8102E] dark:text-red-400">
              {" "}Save Lives
            </span>
          </h2>

          <p className="mt-6 max-w-lg leading-8 text-gray-600 dark:text-gray-400">
            Have questions about LifeDrop? Send us a message.
            We would love to hear from you.
          </p>

          <div className="mt-10 space-y-5">
            <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition-colors dark:border-[#3A3A3A] dark:bg-[#252525]">
              <p className="font-bold text-[#C8102E] dark:text-red-400">
                📍 Our Location
              </p>
              <p className="mt-2 text-gray-600 dark:text-gray-300">
                Dhaka, Bangladesh
              </p>
            </div>

            <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition-colors dark:border-[#3A3A3A] dark:bg-[#252525]">
              <p className="font-bold text-[#C8102E] dark:text-red-400">
                📞 Contact Number
              </p>
              <a
                href="tel:+8801700000000"
                className="mt-2 inline-block text-gray-600 transition hover:text-[#C8102E] dark:text-gray-300 dark:hover:text-red-400"
              >
                +880 1800-000000
              </a>
              <p className="mt-1 text-xs text-gray-400 dark:text-gray-500">
                Demo contact number
              </p>
            </div>

            <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition-colors dark:border-[#3A3A3A] dark:bg-[#252525]">
              <p className="font-bold text-[#C8102E] dark:text-red-400">
                ❤️ Our Mission
              </p>
              <p className="mt-2 text-gray-600 dark:text-gray-300">
                Connecting blood donors with people in need.
              </p>
            </div>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-3xl border border-gray-100 bg-white p-8 shadow-lg shadow-red-100 transition-colors dark:border-[#3A3A3A] dark:bg-[#252525] dark:shadow-none"
        >
          <h3 className="text-2xl font-bold text-[#252525] dark:text-white">
            Send Us a Message
          </h3>

          <div className="mt-7 space-y-5">
            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-300">
                Your Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Enter your name"
                maxLength={100}
                required
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-red-500 focus:ring-2 focus:ring-red-100 dark:border-[#484848] dark:bg-[#181818] dark:text-white dark:placeholder:text-gray-500 dark:focus:border-red-500 dark:focus:ring-red-900/30"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-300">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="Enter your email"
                maxLength={150}
                required
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-red-500 focus:ring-2 focus:ring-red-100 dark:border-[#484848] dark:bg-[#181818] dark:text-white dark:placeholder:text-gray-500 dark:focus:border-red-500 dark:focus:ring-red-900/30"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-300">
                Message
              </label>
              <textarea
                rows={5}
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                placeholder="Write your message..."
                maxLength={2000}
                required
                className="w-full resize-none rounded-xl border border-gray-200 bg-white px-4 py-3 text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-red-500 focus:ring-2 focus:ring-red-100 dark:border-[#484848] dark:bg-[#181818] dark:text-white dark:placeholder:text-gray-500 dark:focus:border-red-500 dark:focus:ring-red-900/30"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-[#C8102E] py-4 font-bold text-white transition hover:bg-[#A50D25] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Sending..." : "Send Message →"}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}