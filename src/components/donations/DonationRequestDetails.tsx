import type { DonationRequest } from "./DonationRequestCard";

type DonationRequestDetailsProps = {
  request: DonationRequest;
  onClose: () => void;
  onDonate: (request: DonationRequest) => void;
  isLoggedIn: boolean;
  isRequestOwner: boolean;
};

export default function DonationRequestDetails({
  request,
  onClose,
  onDonate,
  isLoggedIn,
  isRequestOwner,
}: DonationRequestDetailsProps) {
  const formattedDate = new Date(
    `${request.donationDate}T00:00:00`
  ).toLocaleDateString("en-BD", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const formatTime = (time: string) => {
    if (!time) return "Time unavailable";

    const value = time.trim();
    const match = value.match(/^(\d{1,2}):(\d{2})(?::\d{2})?$/);

    if (!match) return value;

    const hours = Number(match[1]);
    const minutes = match[2];

    if (hours > 23 || hours < 0) return value;

    const period = hours >= 12 ? "PM" : "AM";
    const formattedHours = hours % 12 || 12;

    return `${formattedHours}:${minutes} ${period}`;
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#171717]/65 p-3 backdrop-blur-md sm:p-5"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="request-details-title"
        className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-[28px] border border-gray-200 bg-white shadow-[0_25px_80px_rgba(0,0,0,0.25)] dark:border-[#3A3A3A] dark:bg-[#252525]"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="relative overflow-hidden bg-gradient-to-br from-[#8F0B20] via-[#C8102E] to-[#E63946] px-6 py-8 dark:from-[#181818] dark:via-[#291116] dark:to-[#49101D] sm:px-9 sm:py-9">
          <div className="pointer-events-none absolute -right-12 -top-16 h-56 w-56 rotate-45 border-[28px] border-white/[0.08]" />

          <div className="pointer-events-none absolute bottom-[-70px] right-[30%] h-44 w-44 rotate-12 border-[20px] border-white/[0.08]" />

          <button
            type="button"
            onClick={onClose}
            aria-label="Close details"
            className="absolute right-5 top-5 z-20 flex h-10 w-10 items-center justify-center rounded-xl border border-white/30 bg-white/15 text-2xl text-white shadow-sm transition hover:rotate-90 hover:bg-white hover:text-[#C8102E]"
          >
            ×
          </button>

          <div className="relative z-10">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/15 px-4 py-2 text-[11px] font-extrabold uppercase tracking-[0.16em] text-white shadow-sm">
              <span className="h-2 w-2 rounded-full bg-white" />
              Donation Request Details
            </span>

            <div className="mt-7 flex items-center gap-4 sm:gap-5">
              <div className="flex h-[76px] w-[76px] shrink-0 items-center justify-center rounded-[22px] bg-white text-2xl font-black text-[#C8102E] shadow-lg sm:h-[88px] sm:w-[88px] sm:text-3xl">
                {request.recipientBloodGroup}
              </div>

              <div className="min-w-0">
                <h2
                  id="request-details-title"
                  className="text-2xl font-black tracking-tight text-white sm:text-3xl"
                >
                  {request.recipientName}
                </h2>

                <p className="mt-2 flex items-center gap-2 text-sm font-semibold text-white/85">
                  <svg
                    className="h-4 w-4 shrink-0"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
                    <circle cx="12" cy="10" r="2.5" />
                  </svg>
                  {request.recipientDistrict},{" "}
                  {request.recipientUpazila}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-7 bg-white p-5 dark:bg-[#252525] sm:p-9">
          <section>
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFF1F3] text-[#C8102E] dark:bg-[#351b20] dark:text-red-400">
                <svg
                  className="h-5 w-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                >
                  <rect x="3" y="5" width="18" height="16" rx="2" />
                  <path d="M16 3v4M8 3v4M3 10h18" />
                </svg>
              </div>

              <div>
                <h3 className="text-base font-extrabold text-[#252525] dark:text-white sm:text-lg">
                  Donation Information
                </h3>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  When the blood donation is needed
                </p>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-gray-100 bg-[#F8F8FA] p-5 transition hover:border-[#F5C5CE] hover:bg-[#FFF8F9] dark:border-[#3A3A3A] dark:bg-[#303030] dark:hover:border-red-900 dark:hover:bg-[#351b20]">
                <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400">
                  <svg
                    className="h-4 w-4 text-[#C8102E] dark:text-red-400"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <rect x="3" y="5" width="18" height="16" rx="2" />
                    <path d="M16 3v4M8 3v4M3 10h18" />
                  </svg>
                  <p className="text-[11px] font-extrabold uppercase tracking-wider">
                    Required Date
                  </p>
                </div>

                <p className="mt-3 text-sm font-bold leading-6 text-[#252525] dark:text-gray-200">
                  {formattedDate}
                </p>
              </div>

              <div className="rounded-2xl border border-gray-100 bg-[#F8F8FA] p-5 transition hover:border-[#F5C5CE] hover:bg-[#FFF8F9] dark:border-[#3A3A3A] dark:bg-[#303030] dark:hover:border-red-900 dark:hover:bg-[#351b20]">
                <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400">
                  <svg
                    className="h-4 w-4 text-[#C8102E] dark:text-red-400"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <circle cx="12" cy="12" r="9" />
                    <path d="M12 7v5l3 2" />
                  </svg>
                  <p className="text-[11px] font-extrabold uppercase tracking-wider">
                    Required Time
                  </p>
                </div>

                <p className="mt-3 text-sm font-bold text-[#252525] dark:text-gray-200">
                  {formatTime(request.donationTime)}
                </p>
              </div>
            </div>
          </section>

          <section>
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFF1F3] text-[#C8102E] dark:bg-[#351b20] dark:text-red-400">
                <svg
                  className="h-5 w-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                >
                  <path d="M3 21h18M5 21V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16" />
                  <path d="M9 7h2m2 0h2M9 11h2m2 0h2M9 15h2m2 0h2M11 21v-3h2v3" />
                </svg>
              </div>

              <div>
                <h3 className="text-base font-extrabold text-[#252525] dark:text-white sm:text-lg">
                  Hospital & Location
                </h3>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Where the donation is needed
                </p>
              </div>
            </div>

            <div className="space-y-4 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm dark:border-[#3A3A3A] dark:bg-[#303030]">
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                  Hospital Name
                </p>

                <p className="mt-2 text-sm font-bold leading-6 text-[#252525] dark:text-gray-200">
                  {request.hospitalName}
                </p>
              </div>

              <div className="border-t border-dashed border-gray-200 pt-4 dark:border-gray-600">
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                  Full Address
                </p>

                <p className="mt-2 flex items-start gap-2 text-sm leading-6 text-gray-600 dark:text-gray-300">
                  <svg
                    className="mt-1 h-4 w-4 shrink-0 text-[#C8102E] dark:text-red-400"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
                    <circle cx="12" cy="10" r="2.5" />
                  </svg>
                  {request.fullAddress}
                </p>
              </div>
            </div>
          </section>

          {request.requestMessage && (
            <section>
              <div className="mb-4 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFF1F3] text-[#C8102E] dark:bg-[#351b20] dark:text-red-400">
                  <svg
                    className="h-5 w-5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  >
                    <path d="M21 11.5a8.5 8.5 0 0 1-9 8.5 9.5 9.5 0 0 1-4-.9L3 21l1.9-4.4A8.5 8.5 0 1 1 21 11.5Z" />
                  </svg>
                </div>

                <div>
                  <h3 className="text-base font-extrabold text-[#252525] dark:text-white sm:text-lg">
                    Additional Message
                  </h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    A message from the requester
                  </p>
                </div>
              </div>

              <div className="relative overflow-hidden rounded-2xl border border-[#F8D7DD] bg-[#FFF5F6] p-5 dark:border-red-900 dark:bg-[#351b20]">
                <p className="relative z-10 text-sm leading-7 text-gray-700 dark:text-gray-300">
                  {request.requestMessage}
                </p>
              </div>
            </section>
          )}

          <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-6 dark:border-[#3A3A3A] sm:flex-row">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-xl border border-gray-200 bg-white px-5 py-3.5 text-sm font-bold text-gray-600 transition hover:border-gray-300 hover:bg-gray-50 dark:border-gray-600 dark:bg-[#303030] dark:text-gray-300 dark:hover:bg-[#383838]"
            >
              Close
            </button>

            {isLoggedIn && !isRequestOwner && (
              <button
                type="button"
                onClick={() => onDonate(request)}
                className="flex-1 rounded-xl bg-gradient-to-r from-[#C8102E] to-[#E63946] px-5 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-red-200 transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-red-200 dark:shadow-none"
              >
                Donate Blood →
              </button>
            )}

            {isLoggedIn && isRequestOwner && (
              <div className="flex flex-1 items-center justify-center rounded-xl border border-[#F8D7DD] bg-[#FFF5F6] px-5 py-3.5 text-center text-sm font-semibold text-[#C8102E] dark:border-red-900 dark:bg-[#351b20] dark:text-red-300">
                You cannot donate to your own request.
              </div>
            )}

            {!isLoggedIn && (
              <a
                href="/login"
                className="flex flex-1 items-center justify-center rounded-xl bg-gradient-to-r from-[#C8102E] to-[#E63946] px-5 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-red-200 transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-red-200 dark:shadow-none"
              >
                Login to Donate →
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}