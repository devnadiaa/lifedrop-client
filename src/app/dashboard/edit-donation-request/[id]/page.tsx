"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import { apiRequest } from "@/lib/api";
import { useTheme } from "@/components/providers/ThemeProvider";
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

type LocationItem = {
  id: string;
  name: string;
  district_id?: string;
};

type GeoResponse = {
  data?: LocationItem[];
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

const DISTRICTS_URL =
  "https://raw.githubusercontent.com/nuhil/bangladesh-geocode/master/districts/districts.json";

const UPAZILAS_URL =
  "https://raw.githubusercontent.com/nuhil/bangladesh-geocode/master/upazilas/upazilas.json";

function getLocationData(payload: unknown): LocationItem[] {
  if (!Array.isArray(payload)) return [];

  const table = payload.find(
    (item) =>
      typeof item === "object" &&
      item !== null &&
      Array.isArray((item as GeoResponse).data)
  ) as GeoResponse | undefined;

  return table?.data || [];
}

export default function EditDonationRequestPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { theme, mounted } = useTheme();
  const { data: session, isPending } = authClient.useSession();

  const isDark = mounted && theme === "dark";

  const [form, setForm] = useState<FormData>(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [districts, setDistricts] = useState<LocationItem[]>([]);
  const [allUpazilas, setAllUpazilas] = useState<LocationItem[]>([]);
  const [selectedDistrictId, setSelectedDistrictId] = useState("");
  const [selectedUpazilaId, setSelectedUpazilaId] = useState("");
  const [locationsLoading, setLocationsLoading] = useState(true);

  const loadedRequestRef = useRef<string | null>(null);

  const requestId = params.id;
  const role = (session?.user as { role?: string } | undefined)?.role?.toLowerCase();
  const isAdmin = role === "admin";

  const backLink = isAdmin
    ? "/dashboard/all-blood-donation-request"
    : "/dashboard/my-donation-requests";

  const availableUpazilas = allUpazilas.filter(
    (item) => String(item.district_id) === selectedDistrictId
  );

  useEffect(() => {
    const loadLocations = async () => {
      try {
        const [districtResponse, upazilaResponse] = await Promise.all([
          fetch(DISTRICTS_URL),
          fetch(UPAZILAS_URL),
        ]);

        if (!districtResponse.ok || !upazilaResponse.ok) {
          throw new Error("Could not load district and upazila data.");
        }

        const [districtPayload, upazilaPayload] = await Promise.all([
          districtResponse.json(),
          upazilaResponse.json(),
        ]);

        const districtData = getLocationData(districtPayload);
        const upazilaData = getLocationData(upazilaPayload);

        if (!districtData.length || !upazilaData.length) {
          throw new Error("District and upazila data is unavailable.");
        }

        setDistricts(districtData);
        setAllUpazilas(upazilaData);
      } catch {
        toast.error("Could not load district and upazila list.");
      } finally {
        setLocationsLoading(false);
      }
    };

    loadLocations();
  }, []);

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

  useEffect(() => {
    if (!districts.length || !allUpazilas.length || !form.recipientDistrict) {
      return;
    }

    const matchedDistrict = districts.find(
      (item) =>
        item.name.toLowerCase() ===
        form.recipientDistrict.trim().toLowerCase()
    );

    if (!matchedDistrict) return;

    setSelectedDistrictId(String(matchedDistrict.id));

    const matchedUpazila = allUpazilas.find(
      (item) =>
        String(item.district_id) === String(matchedDistrict.id) &&
        item.name.toLowerCase() ===
          form.recipientUpazila.trim().toLowerCase()
    );

    if (matchedUpazila) {
      setSelectedUpazilaId(String(matchedUpazila.id));
    }
  }, [districts, allUpazilas, form.recipientDistrict, form.recipientUpazila]);

  const handleChange = (
    event: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    const { name, value } = event.target;

    if (name === "recipientDistrict") {
      const selectedDistrict = districts.find(
        (item) => String(item.id) === value
      );

      setSelectedDistrictId(value);
      setSelectedUpazilaId("");

      setForm((current) => ({
        ...current,
        recipientDistrict: selectedDistrict?.name || "",
        recipientUpazila: "",
      }));

      return;
    }

    if (name === "recipientUpazila") {
      const selectedUpazila = availableUpazilas.find(
        (item) => String(item.id) === value
      );

      setSelectedUpazilaId(value);

      setForm((current) => ({
        ...current,
        recipientUpazila: selectedUpazila?.name || "",
      }));

      return;
    }

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (saving) return;

    if (!form.recipientDistrict || !form.recipientUpazila) {
      toast.error("Please select district and upazila.");
      return;
    }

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

  if (isPending || loading || locationsLoading) {
    return (
      <div
        className={`flex min-h-[50vh] items-center justify-center ${
          isDark ? "bg-[#181818]" : "bg-white"
        }`}
      >
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-red-100 border-t-[#C8102E]" />
      </div>
    );
  }

  const inputClass = `w-full rounded-xl border px-4 py-3 text-sm outline-none transition focus:border-[#C8102E] focus:ring-2 focus:ring-red-100 ${
    isDark
      ? "border-white/10 bg-[#292A2D] text-gray-100 placeholder:text-gray-500"
      : "border-gray-200 bg-white text-gray-900"
  }`;

  const labelClass = `mb-2 block text-sm font-semibold ${
    isDark ? "text-gray-200" : "text-gray-700"
  }`;

  return (
    <div
      className={`mx-auto max-w-4xl space-y-6 ${
        isDark ? "text-gray-100" : "text-gray-900"
      }`}
    >
      <div>
        <Link
          href={backLink}
          className="text-sm font-semibold text-[#C8102E] hover:underline"
        >
          ← Back to Requests
        </Link>

        <h1
          className={`mt-4 text-2xl font-extrabold ${
            isDark ? "text-white" : "text-gray-900"
          }`}
        >
          Edit Donation Request
        </h1>

        <p className={`mt-2 text-sm ${isDark ? "text-gray-400" : "text-gray-500"}`}>
          Update the information for this blood donation request.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className={`space-y-6 rounded-2xl border p-5 shadow-sm sm:p-8 ${
          isDark
            ? "border-white/10 bg-[#202124]"
            : "border-gray-100 bg-white"
        }`}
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
            <select
              name="recipientDistrict"
              value={selectedDistrictId}
              onChange={handleChange}
              required
              className={inputClass}
            >
              <option value="">Select district</option>
              {districts.map((district) => (
                <option key={district.id} value={district.id}>
                  {district.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelClass}>Upazila</label>
            <select
              name="recipientUpazila"
              value={selectedUpazilaId}
              onChange={handleChange}
              required
              disabled={!selectedDistrictId}
              className={`${inputClass} disabled:cursor-not-allowed ${
                isDark
                  ? "disabled:bg-[#181818] disabled:text-gray-500"
                  : "disabled:bg-gray-100 disabled:text-gray-400"
              }`}
            >
              <option value="">
                {selectedDistrictId
                  ? "Select upazila"
                  : "Select district first"}
              </option>
              {availableUpazilas.map((upazila) => (
                <option key={upazila.id} value={upazila.id}>
                  {upazila.name}
                </option>
              ))}
            </select>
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

        <div
          className={`flex flex-wrap justify-end gap-3 border-t pt-5 ${
            isDark ? "border-white/10" : "border-gray-100"
          }`}
        >
          <Link
            href={backLink}
            className={`rounded-xl border px-6 py-3 text-sm font-bold transition ${
              isDark
                ? "border-white/10 text-gray-300 hover:bg-[#292A2D]"
                : "border-gray-200 text-gray-600 hover:bg-gray-50"
            }`}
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