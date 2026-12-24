import type { DonationRequest } from "./DonationRequestCard";

type DonateModalProps = {
  request: DonationRequest;
  donorName: string;
  donorEmail: string;
  onClose: () => void;
  onConfirm: () => void;
  isSubmitting: boolean;
};

export default function DonateModal({
  request,
  donorName,
  donorEmail,
  onClose,
  onConfirm,
  isSubmitting,
}: DonateModalProps) {
  const formattedDate = new Date(
    `${request.donationDate}T00:00:00`
  ).toLocaleDateString("en-BD", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const formattedTime = request.donationTime
    ? new Date(
        `2000-01-01T${request.donationTime}`
      ).toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      })
    : "";

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
      onClick={isSubmitting ? undefined : onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="donate-modal-title"
        className="w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl dark:bg-[#252525]"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="bg-[#FFF1F3] px-6 py-8 text-center dark:bg-[#351b20]">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-white text-3xl shadow-sm dark:bg-[#252525]">
            ❤️
          </div>

          <h2
            id="donate-modal-title"
            className="mt-4 text-2xl font-extrabold text-[#252525] dark:text-white"
          >
            Confirm Your Donation
          </h2>

          <p className="mt-2 text-sm leading-6 text-gray-600 dark:text-gray-300">
            Your decision could help save someone's life.
          </p>
        </div>

        <div className="max-h-[75vh] overflow-y-auto p-6">
          <div className="rounded-2xl border border-gray-100 bg-gray-50 p-5 dark:border-gray-700 dark:bg-[#181818]">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[#C8102E] text-lg font-extrabold text-white">
                {request.recipientBloodGroup}
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                  Blood Needed For
                </p>

                <h3 className="mt-1 text-lg font-extrabold text-[#252525] dark:text-white">
                  {request.recipientName}
                </h3>
              </div>
            </div>

            <div className="mt-5 space-y-3 border-t border-gray-200 pt-4 dark:border-gray-700">
              <div>
                <p className="text-xs font-semibold text-gray-400">
                  Hospital
                </p>

                <p className="mt-1 text-sm font-semibold text-gray-700 dark:text-gray-300">
                  {request.hospitalName}
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold text-gray-400">
                  Location
                </p>

                <p className="mt-1 text-sm font-semibold text-gray-700 dark:text-gray-300">
                  {request.recipientUpazila},{" "}
                  {request.recipientDistrict}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <p className="text-xs font-semibold text-gray-400">
                    Donation Date
                  </p>

                  <p className="mt-1 text-sm font-semibold text-gray-700 dark:text-gray-300">
                    {formattedDate}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-semibold text-gray-400">
                    Required Time
                  </p>

                  <p className="mt-1 text-sm font-semibold text-gray-700 dark:text-gray-300">
                    {formattedTime}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6">
            <h3 className="mb-4 text-base font-extrabold text-[#252525] dark:text-white">
              Donor Information
            </h3>

            <div className="space-y-4">
              <div>
                <label
                  htmlFor="donor-name"
                  className="mb-2 block text-sm font-semibold text-gray-600 dark:text-gray-300"
                >
                  Donor Name
                </label>

                <input
                  id="donor-name"
                  type="text"
                  value={donorName}
                  readOnly
                  className="w-full rounded-xl border border-gray-200 bg-gray-100 px-4 py-3 text-sm font-semibold text-gray-700 outline-none dark:border-gray-700 dark:bg-[#181818] dark:text-gray-300"
                />
              </div>

              <div>
                <label
                  htmlFor="donor-email"
                  className="mb-2 block text-sm font-semibold text-gray-600 dark:text-gray-300"
                >
                  Donor Email
                </label>

                <input
                  id="donor-email"
                  type="email"
                  value={donorEmail}
                  readOnly
                  className="w-full rounded-xl border border-gray-200 bg-gray-100 px-4 py-3 text-sm font-semibold text-gray-700 outline-none dark:border-gray-700 dark:bg-[#181818] dark:text-gray-300"
                />
              </div>
            </div>
          </div>

          <div className="mt-5 rounded-xl bg-red-50 p-4 dark:bg-[#351b20]">
            <p className="text-sm leading-6 text-red-700 dark:text-red-200">
              By confirming, you agree to donate blood for this request.
              Please make sure you are available on the scheduled date.
            </p>
          </div>

          <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="flex-1 rounded-xl border border-gray-200 px-5 py-3.5 text-sm font-bold text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-[#333333]"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={onConfirm}
              disabled={isSubmitting}
              className="flex-1 rounded-xl bg-[#C8102E] px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-red-100 transition hover:bg-[#A50D25] disabled:cursor-not-allowed disabled:opacity-60 dark:shadow-none"
            >
              {isSubmitting ? "Confirming..." : "Yes, I'll Donate"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}