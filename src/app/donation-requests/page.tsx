"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiRequest } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import DonationRequestCard, {
  type DonationRequest,
} from "@/components/donations/DonationRequestCard";
import DonationRequestFilters from "@/components/donations/DonationRequestFilters";

type DonationRequestsResponse = {
  success: boolean;
  total: number;
  donationRequests: DonationRequest[];
};

export default function DonationRequestsPage() {
  const router = useRouter();
  const { data: session, isPending: isSessionPending } =
    authClient.useSession();

  const [requests, setRequests] = useState<DonationRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [bloodGroup, setBloodGroup] = useState("");
  const [district, setDistrict] = useState("");

  const dashboardLink = Boolean(session?.user);
  const actionLink = isSessionPending
    ? "/dashboard"
    : dashboardLink
      ? "/dashboard"
      : "/register";

  const loadRequests = useCallback(async () => {
    try {
      setIsLoading(true);
      setError("");

      const result = await apiRequest<DonationRequestsResponse>(
        "/api/donation-requests/public"
      );

      setRequests(result.donationRequests || []);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to load donation requests.";

      setError(message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRequests();
  }, [loadRequests]);

  const districts = [
    "Bagerhat",
    "Bandarban",
    "Barguna",
    "Barishal",
    "Bhola",
    "Bogura",
    "Brahmanbaria",
    "Chandpur",
    "Chapainawabganj",
    "Chattogram",
    "Chuadanga",
    "Cox's Bazar",
    "Cumilla",
    "Dhaka",
    "Dinajpur",
    "Faridpur",
    "Feni",
    "Gaibandha",
    "Gazipur",
    "Gopalganj",
    "Habiganj",
    "Jamalpur",
    "Jashore",
    "Jhalokati",
    "Jhenaidah",
    "Joypurhat",
    "Khagrachhari",
    "Khulna",
    "Kishoreganj",
    "Kurigram",
    "Kushtia",
    "Lakshmipur",
    "Lalmonirhat",
    "Madaripur",
    "Magura",
    "Manikganj",
    "Meherpur",
    "Moulvibazar",
    "Munshiganj",
    "Mymensingh",
    "Naogaon",
    "Narail",
    "Narayanganj",
    "Narsingdi",
    "Natore",
    "Netrokona",
    "Nilphamari",
    "Noakhali",
    "Pabna",
    "Panchagarh",
    "Patuakhali",
    "Pirojpur",
    "Rajbari",
    "Rajshahi",
    "Rangamati",
    "Rangpur",
    "Satkhira",
    "Shariatpur",
    "Sherpur",
    "Sirajganj",
    "Sunamganj",
    "Sylhet",
    "Tangail",
    "Thakurgaon",
  ];

  const filteredRequests = useMemo(() => {
    return requests.filter((request) => {
      const searchValue = search.trim().toLowerCase();

      const matchesSearch =
        !searchValue ||
        request.recipientName.toLowerCase().includes(searchValue) ||
        request.hospitalName.toLowerCase().includes(searchValue);

      const matchesBloodGroup =
        !bloodGroup || request.recipientBloodGroup === bloodGroup;

      const matchesDistrict =
        !district || request.recipientDistrict === district;

      return matchesSearch && matchesBloodGroup && matchesDistrict;
    });
  }, [requests, search, bloodGroup, district]);

  const clearFilters = () => {
    setSearch("");
    setBloodGroup("");
    setDistrict("");
  };

  const handleViewDetails = (request: DonationRequest) => {
    router.push(`/donation-requests/${request._id}`);
  };

  const hasFilters = Boolean(search || bloodGroup || district);

  return (
    <main className="min-h-screen bg-[#F8F8FA] pb-20 transition-colors duration-300 dark:bg-[#181818]">
      <section className="px-4 py-6 sm:px-6 lg:px-8">
        <div className="relative mx-auto grid max-w-7xl overflow-hidden rounded-[28px] bg-gradient-to-br from-[#8F0B20] via-[#C8102E] to-[#E63946] shadow-xl shadow-red-950/10 transition-colors duration-300 dark:from-[#181818] dark:via-[#291116] dark:to-[#49101d] dark:shadow-black/30 md:min-h-[390px] md:grid-cols-[0.95fr_1.05fr]">
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <div className="absolute -right-12 top-8 h-64 w-64 rotate-45 border-[35px] border-white/[0.07]" />

            <div className="absolute right-[32%] top-[-90px] h-72 w-72 rotate-[25deg] border-[24px] border-[#FFE0E5]/[0.08]" />

            <div className="absolute bottom-[-100px] left-[35%] h-72 w-72 rotate-[-35deg] border-[30px] border-white/[0.06]" />

            <div className="absolute right-[5%] top-[15%] h-[70%] w-[38%] rotate-[18deg] bg-white/[0.04] blur-3xl" />

            <div className="absolute right-[20%] top-[25%] h-[55%] w-[20%] rotate-[-25deg] bg-[#FFE0E5]/[0.08] blur-2xl" />
          </div>

          <div className="relative z-10 flex flex-col justify-center px-6 py-9 sm:py-10 sm:pl-10 sm:pr-8 lg:py-10 lg:pl-16 lg:pr-6">
            <span className="inline-flex w-fit items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold uppercase tracking-widest text-white backdrop-blur-sm">
              <span className="h-2 w-2 rounded-full bg-white" />
              Every Drop Matters
            </span>

            <h1 className="mt-4 text-4xl font-black leading-tight text-white sm:text-5xl lg:text-[52px]">
              Be Someone&apos;s
              <span className="block text-[#FFE0E5]">
                Lifesaver Today.
              </span>
            </h1>

            <p className="mt-4 max-w-lg text-base leading-7 text-white/85 sm:text-[17px]">
              Someone, somewhere, is waiting for a life-saving blood
              donation. Explore active requests and make a difference
              with LifeDrop.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href="#requests"
                className="rounded-xl bg-white px-6 py-3.5 text-sm font-extrabold text-[#C8102E] shadow-lg transition hover:-translate-y-0.5 hover:bg-[#FFF1F3] focus:outline-none focus:ring-4 focus:ring-white/30"
              >
                Find Blood Requests →
              </a>

              <Link
                href={actionLink}
                className="rounded-xl border border-white/40 bg-white/10 px-6 py-3.5 text-sm font-bold text-white transition hover:-translate-y-0.5 hover:bg-white/20 focus:outline-none focus:ring-4 focus:ring-white/30"
              >
                {isSessionPending
                  ? "Loading..."
                  : dashboardLink
                    ? "Go to Dashboard"
                    : "Become a Donor"}
              </Link>
            </div>

            <div className="mt-6 grid max-w-sm grid-cols-2 gap-3">
              <div className="rounded-2xl border border-white/20 bg-white/10 p-4 backdrop-blur-sm">
                <p className="text-3xl font-black text-white">
                  {isLoading ? "..." : requests.length}
                </p>

                <p className="mt-1 text-sm font-medium text-white/75">
                  Active Requests
                </p>
              </div>

              <div className="rounded-2xl border border-white/20 bg-white/10 p-4 backdrop-blur-sm">
                <p className="text-3xl font-black text-white">8</p>

                <p className="mt-1 text-sm font-medium text-white/75">
                  Blood Groups
                </p>
              </div>
            </div>
          </div>

          <div className="relative flex min-h-[260px] items-center justify-center sm:min-h-[320px] md:min-h-full">
            <div className="pointer-events-none absolute inset-[10%] rotate-[-12deg] bg-white/20 blur-[100px]" />

            <div className="pointer-events-none absolute right-[8%] top-[15%] h-[65%] w-[65%] rotate-[20deg] bg-white/15 blur-[90px]" />

            <div className="pointer-events-none absolute bottom-[12%] right-[15%] h-[55%] w-[70%] rotate-[-18deg] bg-[#FFE0E5]/20 blur-[80px]" />

            <div className="pointer-events-none absolute right-[12%] top-[12%] h-20 w-20 rotate-45 border-[10px] border-white/15" />

            <div className="pointer-events-none absolute bottom-[12%] left-[8%] h-16 w-16 rotate-[25deg] border-[8px] border-[#FFE0E5]/20" />

            <Image
              src="/lifedrop-donation-illustration.png"
              alt="LifeDrop Blood Donation Illustration"
              width={1200}
              height={1200}
              priority
              className="relative z-10 h-auto w-[100%] max-w-[620px] scale-100 object-contain drop-shadow-[0_0_40px_rgba(255,255,255,0.65)] sm:w-[105%] lg:w-[110%] lg:scale-105"
            />
          </div>
        </div>
      </section>

      <section
        id="requests"
        className="mx-auto max-w-7xl scroll-mt-24 px-5 pt-14 sm:px-8 lg:pt-20"
      >
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-widest text-[#C8102E] dark:text-red-400">
              Help Someone Today
            </span>

            <h2 className="mt-2 text-3xl font-black text-[#252525] dark:text-white sm:text-4xl">
              Blood Donation Requests
            </h2>

            <p className="mt-3 max-w-xl text-sm leading-7 text-gray-500 dark:text-gray-400 sm:text-base">
              Find people who need your blood group and help save a life.
              Your small contribution can make a big difference.
            </p>
          </div>

          <div className="shrink-0 rounded-xl border border-gray-100 bg-white px-5 py-3 shadow-sm dark:border-gray-700 dark:bg-[#252525]">
            <p className="text-xs font-semibold text-gray-400">
              Showing Requests
            </p>

            <p className="mt-1 text-xl font-extrabold text-[#C8102E] dark:text-red-400">
              {filteredRequests.length}{" "}
              <span className="text-sm font-semibold text-gray-400">
                / {requests.length}
              </span>
            </p>
          </div>
        </div>

        <DonationRequestFilters
          search={search}
          bloodGroup={bloodGroup}
          district={district}
          districts={districts}
          onSearchChange={setSearch}
          onBloodGroupChange={setBloodGroup}
          onDistrictChange={setDistrict}
          onClear={clearFilters}
        />

        <div className="mt-8">
          {isLoading && (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <div
                  key={index}
                  className="animate-pulse rounded-2xl border border-gray-100 bg-white p-6 dark:border-gray-700 dark:bg-[#252525]"
                >
                  <div className="flex justify-between">
                    <div className="h-16 w-16 rounded-2xl bg-gray-200 dark:bg-gray-700" />
                    <div className="h-6 w-20 rounded-full bg-gray-200 dark:bg-gray-700" />
                  </div>

                  <div className="mt-6 h-4 w-32 rounded bg-gray-200 dark:bg-gray-700" />
                  <div className="mt-3 h-6 w-48 rounded bg-gray-200 dark:bg-gray-700" />
                  <div className="mt-3 h-4 w-full rounded bg-gray-200 dark:bg-gray-700" />

                  <div className="mt-7 space-y-4 border-y border-gray-100 py-6 dark:border-gray-700">
                    <div className="h-10 rounded bg-gray-100 dark:bg-gray-700" />
                    <div className="h-10 rounded bg-gray-100 dark:bg-gray-700" />
                    <div className="h-10 rounded bg-gray-100 dark:bg-gray-700" />
                  </div>

                  <div className="mt-6 h-12 rounded-xl bg-gray-200 dark:bg-gray-700" />
                </div>
              ))}
            </div>
          )}

          {!isLoading && error && (
            <div className="rounded-3xl border border-red-100 bg-white px-6 py-14 text-center shadow-sm dark:border-red-900/40 dark:bg-[#252525]">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-3xl dark:bg-red-950/40">
                ⚠️
              </div>

              <h3 className="mt-5 text-xl font-extrabold text-[#252525] dark:text-white">
                Unable to Load Requests
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-500 dark:text-gray-400">
                {error}
              </p>

              <button
                type="button"
                onClick={loadRequests}
                className="mt-6 rounded-xl bg-[#C8102E] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#A50D25] focus:outline-none focus:ring-4 focus:ring-red-200 dark:focus:ring-red-900"
              >
                Try Again
              </button>
            </div>
          )}

          {!isLoading && !error && filteredRequests.length === 0 && (
            <div className="rounded-3xl border border-gray-100 bg-white px-6 py-16 text-center shadow-sm dark:border-gray-700 dark:bg-[#252525]">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#FFF1F3] text-4xl dark:bg-[#351b20]">
                🩸
              </div>

              <h3 className="mt-5 text-xl font-extrabold text-[#252525] dark:text-white">
                {hasFilters
                  ? "No Matching Requests Found"
                  : "No Active Requests Right Now"}
              </h3>

              <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-gray-500 dark:text-gray-400">
                {hasFilters
                  ? "Try changing your search or filters to find more donation requests."
                  : "There are currently no pending blood donation requests. Please check back later."}
              </p>

              {hasFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="mt-6 rounded-xl bg-[#C8102E] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#A50D25] focus:outline-none focus:ring-4 focus:ring-red-200 dark:focus:ring-red-900"
                >
                  Clear All Filters
                </button>
              )}
            </div>
          )}

          {!isLoading && !error && filteredRequests.length > 0 && (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredRequests.map((request) => (
                <DonationRequestCard
                  key={request._id}
                  request={request}
                  onViewDetails={handleViewDetails}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="mx-auto mt-20 max-w-7xl px-5 sm:px-8">
        <div className="relative overflow-hidden rounded-3xl border border-red-100 bg-[#FFF1F3] px-6 py-10 transition-colors duration-300 dark:border-gray-700 dark:bg-[#252525] sm:px-10 sm:py-12">
          <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-red-200/40 blur-3xl dark:bg-red-900/20" />

          <div className="relative flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div className="max-w-2xl">
              <span className="text-xs font-extrabold uppercase tracking-widest text-[#C8102E] dark:text-red-400">
                Make a Difference
              </span>

              <h2 className="mt-3 text-2xl font-black text-[#252525] dark:text-white sm:text-3xl">
                Your Blood Can Give Someone Another Tomorrow.
              </h2>

              <p className="mt-3 text-sm leading-7 text-gray-600 dark:text-gray-400">
                Join our community of donors and be ready to help when
                someone needs you.
              </p>
            </div>

            <Link
              href={actionLink}
              className="shrink-0 rounded-xl bg-[#C8102E] px-7 py-4 text-sm font-extrabold text-white shadow-lg shadow-red-200/50 transition hover:-translate-y-0.5 hover:bg-[#A50D25] focus:outline-none focus:ring-4 focus:ring-red-200 dark:shadow-red-950/30 dark:focus:ring-red-900"
            >
              {isSessionPending
                ? "Loading..."
                : dashboardLink
                  ? "Go to Dashboard →"
                  : "Join LifeDrop →"}
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}