"use client";

import { useState, FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { toast } from "react-toastify";
import { authClient } from "@/lib/auth-client";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (loading) return;

    if (!email.trim() || !password) {
      toast.error("Please enter your email and password.");
      return;
    }

    setLoading(true);

    try {
      const { data, error } = await authClient.signIn.email({
        email: email.trim(),
        password,
      });

      if (error) {
        toast.error(error.message || "Login failed. Please try again.");
        setLoading(false);
        return;
      }

      if (!data) {
        toast.error("Login failed. Please try again.");
        setLoading(false);
        return;
      }

      toast.success("Login successful! Welcome to LifeDrop.");

      window.location.assign("/dashboard");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );

      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#FFF1F3] px-4 py-12 sm:px-6">
      <div className="mx-auto grid max-w-5xl overflow-hidden rounded-3xl bg-white shadow-xl lg:grid-cols-2">
        <div className="relative hidden min-h-[650px] flex-col justify-between overflow-hidden bg-[#FFF1F3] p-10 text-[#252525] lg:flex">
          <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full border-[45px] border-[#C8102E]/5" />

          <div className="absolute -bottom-32 -left-20 h-96 w-96 rounded-full border-[55px] border-[#C8102E]/5" />

          <div className="relative z-10">
            <span className="inline-flex rounded-full border border-red-100 bg-white px-4 py-2 text-sm font-bold tracking-wide text-[#C8102E] shadow-sm">
              GIVE BLOOD • SAVE LIVES
            </span>

            <h2 className="mt-7 text-[42px] font-extrabold leading-tight">
              Every Drop
              <br />
              Makes a
              <span className="text-[#C8102E]"> Difference.</span>
            </h2>

            <p className="mt-4 max-w-sm text-lg leading-8 text-gray-600">
              Your kindness can give someone another chance at life. Join the
              LifeDrop community and be there when someone needs you most.
            </p>

            <div className="mt-2 flex justify-center">
              <Image
                src="/lifedrop-donor-illustration.png"
                alt="A happy blood donor donating blood"
                width={700}
                height={400}
                className="h-[270px] w-full max-w-[480px] scale-[1.65] object-contain"
              />
            </div>
          </div>

          <div className="relative z-10 rounded-2xl border border-red-100 bg-white p-5 shadow-sm">
            <p className="text-lg font-bold text-[#C8102E]">
              "A single drop of blood can make a world of difference."
            </p>

            <p className="mt-2 text-sm text-gray-500">
              Together, we can save more lives.
            </p>
          </div>
        </div>

        <div className="flex flex-col justify-center px-7 py-12 sm:px-12 lg:px-14">
          <Link href="/" className="mb-10 inline-flex w-fit items-center">
            <Image
              src="/lifedrop-logo.png"
              alt="LifeDrop Logo"
              width={170}
              height={60}
              priority
              className="h-auto w-40 object-contain"
            />
          </Link>

          <div className="mb-8">
            <p className="mb-3 text-sm font-bold uppercase tracking-widest text-[#C8102E]">
              Welcome Back
            </p>

            <h1 className="text-3xl font-extrabold tracking-tight text-[#252525] sm:text-4xl">
              Login to Your Account
            </h1>

            <p className="mt-3 leading-7 text-gray-500">
              Welcome back! Sign in to continue making a difference and
              helping save lives.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                Email Address
              </label>

              <input
                id="email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="Enter your email address"
                autoComplete="email"
                required
                disabled={loading}
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3.5 text-sm outline-none transition focus:border-[#C8102E] focus:ring-2 focus:ring-red-100 disabled:bg-gray-50"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                Password
              </label>

              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                  disabled={loading}
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3.5 pr-20 text-sm outline-none transition focus:border-[#C8102E] focus:ring-2 focus:ring-red-100 disabled:bg-gray-50"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  disabled={loading}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-[#C8102E] hover:underline disabled:opacity-50"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-[#C8102E] px-5 py-4 text-sm font-bold text-white shadow-lg shadow-red-100 transition hover:-translate-y-0.5 hover:bg-[#A50D25] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Logging in..." : "Login to LifeDrop"}
            </button>
          </form>

          <p className="mt-8 text-center text-sm text-gray-500">
            Don't have an account?{" "}
            <Link
              href="/register"
              className="font-bold text-[#C8102E] hover:underline"
            >
              Become a Donor
            </Link>
          </p>

          <Link
            href="/"
            className="mt-8 text-center text-sm font-medium text-gray-400 transition hover:text-[#C8102E]"
          >
            ← Back to Home
          </Link>
        </div>
      </div>
    </main>
  );
}