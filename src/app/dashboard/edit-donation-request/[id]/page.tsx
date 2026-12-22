"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import { apiRequest } from "@/lib/api";
import { toast } from "react-toastify";

type DonationRequest = {
  _id: string;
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

type RequestResponse = {
  success: boolean;
  request?: DonationRequest;
  donationRequest?: DonationRequest;
  donationRequests?: DonationRequest[];
  message?: string;
};

type FormData = {
  recipientName: string;
  recipientBloodGroup: string;
  recipientDistrict: string;
  recipientUpazila: string;
  hospitalName: string;
  fullAddress: string;
  donationDate: string;
  donationTime: string;
  requestMessage: string;
};

const initialForm: FormData = {
  recipientName: "",
  recipientBloodGroup: "",
  recipientDistrict: "",
  recipientUpazila: "",
  hospitalName: "",
  fullAddress: "",
  donationDate: "",
  donationTime: "",
  requestMessage: "",
};

export default function EditDonationRequestPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const [form, setForm] = useState<FormData>(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadedRequestRef = useRef<string | null>(null);

  const requestId = params.id;
  const role = (session?.user as { role?: string } | undefined)?.role?.toLowerCase();
  const isAdmin = role === "admin";

  const backLink = isAdmin
    ? "/dashboard/all-blood-donation-request"
    : "/dashboard/my-donation-requests";

  const loadRequest = useCallback(async () => {
    try {
      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        throw new Error("Authentication required.");
      }

      const result = await apiRequest<RequestResponse>(
        `/api/donation-requests/${requestId}`,
        {
          token,
          cache: "no-store",
        }
      );

      const request =
        result.donationRequest ||
        result.request ||
        result.donationRequests?.find(
          (item) => item._id === requestId
        );

      if (!result.success || !request) {
        throw new Error(result.message || "Donation request not found.");
      }

      if (!isAdmin && request.status !== "pending") {
        toast.error("Only pending requests can be edited.");
        router.replace(backLink);
        return;
      }

      setForm({
        recipientName: request.recipientName || "",
        recipientBloodGroup: request.recipientBloodGroup || "",
        recipientDistrict: request.recipientDistrict || "",
        recipientUpazila: request.recipientUpazila || "",
        hospitalName: request.hospitalName || "",
        fullAddress: request.fullAddress || "",
        donationDate: request.donationDate
          ? request.donationDate.slice(0, 10)
          : "",
        donationTime: request.donationTime
          ? request.donationTime.slice(0, 5)
          : "",
        requestMessage: request.requestMessage || "",
      });
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not load donation request."
      );
      router.replace(backLink);
    } finally {
      setLoading(false);
    }
  }, [requestId, isAdmin, router, backLink]);

  useEffect(() => {
    if (isPending || !session?.user || !requestId) return;

    if (loadedRequestRef.current === requestId) return;

    loadedRequestRef.current = requestId;
    loadRequest();
  }, [isPending, session?.user, requestId, loadRequest]);

  const handleChange = (
    event: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (saving) return;

    setSaving(true);

    try {
      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        throw new Error("Authentication required.");
      }

      const endpoint = isAdmin
        ? `/api/donation-requests/manage/${requestId}`
        : `/api/donation-requests/${requestId}`;

      const result = await apiRequest<RequestResponse>(endpoint, {
        method: "PATCH",
        token,
        body: JSON.stringify(form),
      });

      toast.success(
        result.message || "Donation request updated successfully."
      );

      router.push(backLink);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not update donation request."
      );
    } finally {
      setSaving(false);
    }
  };

  if (isPending || loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-red-100 border-t-[#C8102E]" />
      </div>
    );
  }

  const inputClass =
    "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-[#C8102E] focus:ring-2 focus:ring-red-100";

  const labelClass = "mb-2 block text-sm font-semibold text-gray-700";

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <Link
          href={backLink}
          className="text-sm font-semibold text-[#C8102E] hover:underline"
        >
          ← Back to Requests
        </Link>

        <h1 className="mt-4 text-2xl font-extrabold text-gray-900">
          Edit Donation Request
        </h1>

        <p className="mt-2 text-sm text-gray-500">
          Update the information for this blood donation request.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-8"
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className={labelClass}>Recipient Name</label>
            <input
              name="recipientName"
              value={form.recipientName}
              onChange={handleChange}
              required
              className={inputClass}
              placeholder="Enter recipient name"
            />
          </div>

          <div>
            <label className={labelClass}>Blood Group</label>
            <select
              name="recipientBloodGroup"
              value={form.recipientBloodGroup}
              onChange={handleChange}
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
            <label className={labelClass}>District</label>
            <input
              name="recipientDistrict"
              value={form.recipientDistrict}
              onChange={handleChange}
              required
              className={inputClass}
              placeholder="Enter district"
            />
          </div>

          <div>
            <label className={labelClass}>Upazila</label>
            <input
              name="recipientUpazila"
              value={form.recipientUpazila}
              onChange={handleChange}
              required
              className={inputClass}
              placeholder="Enter upazila"
            />
          </div>

          <div>
            <label className={labelClass}>Hospital Name</label>
            <input
              name="hospitalName"
              value={form.hospitalName}
              onChange={handleChange}
              required
              className={inputClass}
              placeholder="Enter hospital name"
            />
          </div>

          <div>
            <label className={labelClass}>Donation Date</label>
            <input
              type="date"
              name="donationDate"
              value={form.donationDate}
              onChange={handleChange}
              min={new Date().toLocaleDateString("en-CA")}
              required
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Donation Time</label>
            <input
              type="time"
              name="donationTime"
              value={form.donationTime}
              onChange={handleChange}
              required
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <label className={labelClass}>Full Address</label>
          <textarea
            name="fullAddress"
            value={form.fullAddress}
            onChange={handleChange}
            required
            rows={3}
            className={inputClass}
            placeholder="Enter complete address"
          />
        </div>

        <div>
          <label className={labelClass}>Additional Message (Optional)</label>
          <textarea
            name="requestMessage"
            value={form.requestMessage}
            onChange={handleChange}
            rows={4}
            maxLength={1000}
            className={inputClass}
            placeholder="Write any additional information..."
          />
        </div>

        <div className="flex flex-wrap justify-end gap-3 border-t border-gray-100 pt-5">
          <Link
            href={backLink}
            className="rounded-xl border border-gray-200 px-6 py-3 text-sm font-bold text-gray-600 hover:bg-gray-50"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-[#C8102E] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#A30D25] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? "Saving Changes..." : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
}
