"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { apiRequest } from "@/lib/api";
import { toast } from "react-toastify";

type UserWithProfile = {
  name?: string;
  email?: string;
  role?: string;
  status?: string;
};

type CreateRequestResponse = {
  success: boolean;
  message?: string;
};

export default function CreateDonationRequestPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user as UserWithProfile | undefined;

  const [form, setForm] = useState({
    recipientName: "",
    recipientBloodGroup: "",
    recipientDistrict: "",
    recipientUpazila: "",
    hospitalName: "",
    fullAddress: "",
    donationDate: "",
    donationTime: "",
    requestMessage: "",
  });

  const [submitting, setSubmitting] = useState(false);

  const updateField = (
    event: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (user?.role !== "donor" || user?.status !== "active") {
      toast.error("Only active donors can create donation requests.");
      return;
    }

    setSubmitting(true);

    try {
      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        throw new Error("Authentication required. Please log in again.");
      }

      const result = await apiRequest<CreateRequestResponse>(
        "/api/donation-requests",
        {
          method: "POST",
          token,
          body: JSON.stringify(form),
        }
      );

      toast.success(result.message || "Donation request created successfully.");
      router.push("/dashboard/my-donation-requests");
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not create donation request."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (isPending) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-red-100 border-t-[#C8102E]" />
      </div>
    );
  }

  if (user?.role !== "donor" || user?.status !== "active") {
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border border-red-100 bg-white p-8 text-center shadow-sm">
        <h1 className="text-xl font-extrabold text-gray-900">
          Access Restricted
        </h1>
        <p className="mt-3 text-sm text-gray-500">
          Only active donor accounts can create blood donation requests.
        </p>
      </div>
    );
  }

  const inputClass =
    "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-[#C8102E] focus:ring-2 focus:ring-red-100";

  const labelClass = "mb-2 block text-sm font-semibold text-gray-700";

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-gray-900">
          Create Donation Request
        </h1>
        <p className="mt-2 text-sm text-gray-500">
          Share the details of the person who needs blood.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8"
      >
        <section>
          <h2 className="mb-4 text-lg font-bold text-gray-900">
            Requester Information
          </h2>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className={labelClass}>Requester Name</label>
              <input
                value={user?.name || ""}
                readOnly
                className={`${inputClass} bg-gray-50`}
              />
            </div>

            <div>
              <label className={labelClass}>Requester Email</label>
              <input
                value={user?.email || ""}
                readOnly
                className={`${inputClass} bg-gray-50`}
              />
            </div>
          </div>
        </section>

        <section>
          <h2 className="mb-4 text-lg font-bold text-gray-900">
            Recipient Information
          </h2>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className={labelClass}>Recipient Name *</label>
              <input
                name="recipientName"
                value={form.recipientName}
                onChange={updateField}
                required
                maxLength={100}
                placeholder="Enter recipient name"
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Blood Group *</label>
              <select
                name="recipientBloodGroup"
                value={form.recipientBloodGroup}
                onChange={updateField}
                required
                className={inputClass}
              >
                <option value="">Select blood group</option>
                {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map(
                  (group) => (
                    <option key={group} value={group}>
                      {group}
                    </option>
                  )
                )}
              </select>
            </div>

            <div>
              <label className={labelClass}>District *</label>
              <input
                name="recipientDistrict"
                value={form.recipientDistrict}
                onChange={updateField}
                required
                placeholder="Enter district"
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Upazila *</label>
              <input
                name="recipientUpazila"
                value={form.recipientUpazila}
                onChange={updateField}
                required
                placeholder="Enter upazila"
                className={inputClass}
              />
            </div>

            <div className="sm:col-span-2">
              <label className={labelClass}>Hospital Name *</label>
              <input
                name="hospitalName"
                value={form.hospitalName}
                onChange={updateField}
                required
                placeholder="Enter hospital name"
                className={inputClass}
              />
            </div>

            <div className="sm:col-span-2">
              <label className={labelClass}>Full Address *</label>
              <textarea
                name="fullAddress"
                value={form.fullAddress}
                onChange={updateField}
                required
                rows={3}
                placeholder="Enter complete address"
                className={inputClass}
              />
            </div>
          </div>
        </section>

        <section>
          <h2 className="mb-4 text-lg font-bold text-gray-900">
            Donation Schedule
          </h2>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className={labelClass}>Donation Date *</label>
              <input
                type="date"
                name="donationDate"
                value={form.donationDate}
                onChange={updateField}
                min={new Date().toLocaleDateString("en-CA")}
                required
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Donation Time *</label>
              <input
                type="time"
                name="donationTime"
                value={form.donationTime}
                onChange={updateField}
                required
                className={inputClass}
              />
            </div>
          </div>
        </section>

        <section>
          <label className={labelClass}>Additional Message (Optional)</label>
          <textarea
            name="requestMessage"
            value={form.requestMessage}
            onChange={updateField}
            rows={4}
            maxLength={500}
            placeholder="Add any additional information..."
            className={inputClass}
          />
        </section>

        <div className="flex flex-wrap justify-end gap-3 border-t border-gray-100 pt-5">
          <button
            type="button"
            onClick={() => router.back()}
            disabled={submitting}
            className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-bold text-gray-600 transition hover:bg-gray-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={submitting}
            className="rounded-xl bg-[#C8102E] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#A30D25] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? "Submitting..." : "Submit Donation Request"}
          </button>
        </div>
      </form>
    </div>
  );
}