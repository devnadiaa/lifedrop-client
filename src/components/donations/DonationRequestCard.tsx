type DonationRequest = {
  _id: string;
  requesterId: string;
  recipientName: string;
  recipientBloodGroup: string;
  recipientDistrict: string;
  recipientUpazila: string;
  hospitalName: string;
  fullAddress: string;
  donationDate: string;
  donationTime: string;
  requestMessage?: string;
  status: string;
};

type DonationRequestCardProps = {
  request: DonationRequest;
  onViewDetails: (request: DonationRequest) => void;
};

export type { DonationRequest };

export default function DonationRequestCard({
  request,
  onViewDetails,
}: DonationRequestCardProps) {
  const formattedDate = new Date(
    `${request.donationDate}T00:00:00`
  ).toLocaleDateString("en-BD", {
    day: "numeric",
    month: "short",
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
    <article className="group flex h-full flex-col rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-red-100 hover:shadow-xl dark:border-[#3A3A3A] dark:bg-[#252525] dark:hover:border-red-900 dark:hover:shadow-black/20 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#FFF1F3] text-xl font-extrabold text-[#C8102E] dark:bg-[#351b20] dark:text-red-400">
          {request.recipientBloodGroup}
        </div>

        <span className="rounded-full bg-green-50 px-3 py-1.5 text-xs font-bold uppercase tracking-wide text-green-700 dark:bg-green-900/30 dark:text-green-300">
          {request.status}
        </span>
      </div>

      <div className="mt-5">
        <p className="text-xs font-bold uppercase tracking-widest text-[#C8102E] dark:text-red-400">
          Blood Donation Request
        </p>

        <h3 className="mt-2 text-xl font-extrabold text-[#252525] transition group-hover:text-[#C8102E] dark:text-white dark:group-hover:text-red-400">
          {request.recipientName}
        </h3>

        <p className="mt-2 text-sm leading-6 text-gray-500 dark:text-gray-400">
          {request.hospitalName}
        </p>
      </div>

      <div className="my-5 space-y-3 border-y border-gray-100 py-5 dark:border-[#3A3A3A]">
        <div className="flex items-start gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-50 text-[#C8102E] dark:bg-[#351b20] dark:text-red-400">
            📍
          </span>

          <div>
            <p className="text-xs font-semibold text-gray-400 dark:text-gray-500">
              Location
            </p>

            <p className="mt-1 text-sm font-semibold text-gray-700 dark:text-gray-300">
              {request.recipientUpazila}, {request.recipientDistrict}
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-50 text-[#C8102E] dark:bg-[#351b20] dark:text-red-400">
            📅
          </span>

          <div>
            <p className="text-xs font-semibold text-gray-400 dark:text-gray-500">
              Donation Date
            </p>

            <p className="mt-1 text-sm font-semibold text-gray-700 dark:text-gray-300">
              {formattedDate}
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-50 text-[#C8102E] dark:bg-[#351b20] dark:text-red-400">
            🕒
          </span>

          <div>
            <p className="text-xs font-semibold text-gray-400 dark:text-gray-500">
              Required Time
            </p>

            <p className="mt-1 text-sm font-semibold text-gray-700 dark:text-gray-300">
              {formatTime(request.donationTime)}
            </p>
          </div>
        </div>
      </div>

      {request.requestMessage && (
        <p className="mb-5 line-clamp-2 text-sm leading-6 text-gray-500 dark:text-gray-400">
          {request.requestMessage}
        </p>
      )}

      <button
        type="button"
        onClick={() => onViewDetails(request)}
        className="mt-auto flex w-full items-center justify-center gap-2 rounded-xl bg-[#C8102E] px-5 py-3.5 text-sm font-bold text-white transition hover:bg-[#A50D25] focus:outline-none focus:ring-4 focus:ring-red-100 dark:focus:ring-red-900"
      >
        View Details
        <span aria-hidden="true">→</span>
      </button>
    </article>
  );
}