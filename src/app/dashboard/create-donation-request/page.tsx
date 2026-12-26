"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { usePathname } from "next/navigation";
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

type LocationItem = {
  id: string;
  name: string;
  district_id?: string;
};

type GeoResponse = {
  data?: LocationItem[];
};

const DISTRICTS_URL =
  "https://raw.githubusercontent.com/nuhil/bangladesh-geocode/master/districts/districts.json";

const UPAZILAS_URL =
  "https://raw.githubusercontent.com/nuhil/bangladesh-geocode/master/upazilas/upazilas.json";

const emptyForm = {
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

export default function CreateDonationRequestPage() {
  const router = useRouter();
  const pathname = usePathname();

  const { data: session, isPending } = authClient.useSession();
  const user = session?.user as UserWithProfile | undefined;

  const [form, setForm] = useState(emptyForm);

  const [districts, setDistricts] = useState<LocationItem[]>([]);
  const [allUpazilas, setAllUpazilas] = useState<LocationItem[]>([]);
  const [selectedDistrictId, setSelectedDistrictId] = useState("");
  const [selectedUpazilaId, setSelectedUpazilaId] = useState("");
  const [locationsLoading, setLocationsLoading] = useState(true);

  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setForm({ ...emptyForm });
    setSelectedDistrictId("");
    setSelectedUpazilaId("");
  }, [pathname]);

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

  const availableUpazilas = allUpazilas.filter(
    (item) => String(item.district_id) === selectedDistrictId
  );

  const updateField = (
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

    if (user?.role !== "donor" || user?.status !== "active") {
      toast.error("Only active donors can create donation requests.");
      return;
    }

    if (!form.recipientDistrict || !form.recipientUpazila) {
      toast.error("Please select district and upazila.");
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

      setForm({ ...emptyForm });
      setSelectedDistrictId("");
      setSelectedUpazilaId("");

      toast.success(
        result.message || "Donation request created successfully."
      );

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

  if (isPending || locationsLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-red-100 border-t-[#C8102E] dark:border-white/10 dark:border-t-[#E63946]" />
      </div>
    );
  }

  if (user?.role !== "donor" || user?.status !== "active") {
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border border-red-100 bg-white p-8 text-center shadow-sm dark:border-white/10 dark:bg-[#202124]">
        <h1 className="text-xl font-extrabold text-gray-900 dark:text-white">
          Access Restricted
        </h1>

        <p className="mt-3 text-sm text-gray-500 dark:text-gray-400">
          Only active donor accounts can create blood donation requests.
        </p>
      </div>
    );
  }

  const inputClass =
    "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-[#C8102E] focus:ring-2 focus:ring-red-100 dark:border-white/10 dark:bg-[#292A2D] dark:text-gray-100 dark:placeholder:text-gray-500 dark:focus:border-red-500 dark:focus:ring-red-500/10";

  const labelClass =
    "mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-300";

  const sectionTitleClass =
    "mb-4 text-lg font-bold text-gray-900 dark:text-white";

  return (
    <div className="mx-auto max-w-4xl space-y-6 pb-8">
      <div className="relative overflow-hidden rounded-2xl border border-red-100 bg-gradient-to-r from-[#FFF5F5] via-white to-[#FFE5E8] p-6 dark:border-white/10 dark:bg-gradient-to-r dark:from-[#29191D] dark:via-[#1D1D1D] dark:to-[#35151D] sm:p-8">
        <div className="pointer-events-none absolute -right-10 -top-16 h-56 w-56 rounded-full bg-red-200/30 blur-3xl dark:bg-red-600/10" />

        <div className="relative z-10">
          <span className="inline-flex items-center gap-2 rounded-full bg-red-100 px-3 py-1.5 text-xs font-bold text-[#C8102E] dark:bg-red-500/15 dark:text-red-300">
            ♥ HELP SAVE A LIFE
          </span>

          <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-gray-900 dark:text-white sm:text-3xl">
            Create Donation Request
          </h1>

          <p className="mt-2 max-w-lg text-sm leading-6 text-gray-600 dark:text-gray-300">
            Share the details of the person who needs blood and help connect
            them with a donor.
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        autoComplete="off"
        className="space-y-7 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-[#202124] sm:p-8"
      >
        <section>
          <h2 className={sectionTitleClass}>Requester Information</h2>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className={labelClass}>Requester Name</label>
              <input
                value={user?.name || ""}
                readOnly
                autoComplete="off"
                className={`${inputClass} bg-gray-50 dark:bg-[#292A2D]`}
              />
            </div>

            <div>
              <label className={labelClass}>Requester Email</label>
              <input
                value={user?.email || ""}
                readOnly
                autoComplete="off"
                className={`${inputClass} bg-gray-50 dark:bg-[#292A2D]`}
              />
            </div>
          </div>
        </section>

        <section className="border-t border-gray-100 pt-6 dark:border-white/10">
          <h2 className={sectionTitleClass}>Recipient Information</h2>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className={labelClass}>
                Recipient Name <span className="text-red-500">*</span>
              </label>

              <input
                name="recipientName"
                value={form.recipientName}
                onChange={updateField}
                autoComplete="off"
                required
                maxLength={100}
                placeholder="Enter recipient name"
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>
                Blood Group <span className="text-red-500">*</span>
              </label>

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
              <label className={labelClass}>
                District <span className="text-red-500">*</span>
              </label>

              <select
                name="recipientDistrict"
                value={selectedDistrictId}
                onChange={updateField}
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
              <label className={labelClass}>
                Upazila <span className="text-red-500">*</span>
              </label>

              <select
                name="recipientUpazila"
                value={selectedUpazilaId}
                onChange={updateField}
                required
                disabled={!selectedDistrictId}
                className={`${inputClass} disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-400 dark:disabled:bg-[#181818] dark:disabled:text-gray-500`}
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

            <div className="sm:col-span-2">
              <label className={labelClass}>
                Hospital Name <span className="text-red-500">*</span>
              </label>

              <input
                name="hospitalName"
                value={form.hospitalName}
                onChange={updateField}
                autoComplete="off"
                required
                placeholder="Enter hospital name"
                className={inputClass}
              />
            </div>

            <div className="sm:col-span-2">
              <label className={labelClass}>
                Full Address <span className="text-red-500">*</span>
              </label>

              <textarea
                name="fullAddress"
                value={form.fullAddress}
                onChange={updateField}
                autoComplete="off"
                required
                rows={3}
                placeholder="Enter complete address"
                className={inputClass}
              />
            </div>
          </div>
        </section>

        <section className="border-t border-gray-100 pt-6 dark:border-white/10">
          <h2 className={sectionTitleClass}>Donation Schedule</h2>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className={labelClass}>
                Donation Date <span className="text-red-500">*</span>
              </label>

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
              <label className={labelClass}>
                Donation Time <span className="text-red-500">*</span>
              </label>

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

        <section className="border-t border-gray-100 pt-6 dark:border-white/10">
          <label className={labelClass}>
            Additional Message (Optional)
          </label>

          <textarea
            name="requestMessage"
            value={form.requestMessage}
            onChange={updateField}
            autoComplete="off"
            rows={4}
            maxLength={500}
            placeholder="Add any additional information..."
            className={inputClass}
          />
        </section>

        <div className="flex flex-wrap justify-end gap-3 border-t border-gray-100 pt-5 dark:border-white/10">
          <button
            type="button"
            onClick={() => router.back()}
            disabled={submitting}
            className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-bold text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-white/10 dark:text-gray-300 dark:hover:bg-white/5"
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