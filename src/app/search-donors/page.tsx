"use client";

import { FormEvent, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { toast } from "react-toastify";
import { apiRequest } from "@/lib/api";

type LocationItem = {
  id: string;
  name: string;
  district_id?: string;
};

type GeoResponse = {
  data?: LocationItem[];
};

type Donor = {
  _id: string;
  name: string;
  image?: string;
  bloodGroup: string;
  district: string;
  upazila: string;
};

type DonorSearchResponse = {
  success: boolean;
  total: number;
  donors: Donor[];
};

const bloodGroups = [
  "A+",
  "A-",
  "B+",
  "B-",
  "AB+",
  "AB-",
  "O+",
  "O-",
];

export default function SearchDonorsPage() {
  const [bloodGroup, setBloodGroup] = useState("");
  const [district, setDistrict] = useState("");
  const [upazila, setUpazila] = useState("");

  const [districts, setDistricts] = useState<LocationItem[]>([]);
  const [upazilas, setUpazilas] = useState<LocationItem[]>([]);
  const [donors, setDonors] = useState<Donor[]>([]);

  const [locationLoading, setLocationLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  useEffect(() => {
    const loadDistricts = async () => {
      try {
        const response = await fetch(
          "https://raw.githubusercontent.com/nuhil/bangladesh-geocode/master/districts/districts.json"
        );

        if (!response.ok) {
          throw new Error("Failed to load districts");
        }

        const result: GeoResponse[] = await response.json();
        setDistricts(result[2]?.data || []);
      } catch {
        toast.error("Could not load districts. Please refresh the page.");
      } finally {
        setLocationLoading(false);
      }
    };

    loadDistricts();
  }, []);

  useEffect(() => {
    const loadUpazilas = async () => {
      if (!district) {
        setUpazilas([]);
        return;
      }

      try {
        const response = await fetch(
          "https://raw.githubusercontent.com/nuhil/bangladesh-geocode/master/upazilas/upazilas.json"
        );

        if (!response.ok) {
          throw new Error("Failed to load upazilas");
        }

        const result: GeoResponse[] = await response.json();

        setUpazilas(
          (result[2]?.data || []).filter(
            (item) => item.district_id === district
          )
        );
      } catch {
        toast.error("Could not load upazilas. Please try again.");
      }
    };

    loadUpazilas();
  }, [district]);

  const handleSearch = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!bloodGroup && !district && !upazila) {
      toast.error("Please select at least one search filter.");
      return;
    }

    try {
      setSearching(true);
      setHasSearched(true);
      setDonors([]);

      const selectedDistrict = districts.find(
        (item) => item.id === district
      );

      const selectedUpazila = upazilas.find(
        (item) => item.id === upazila
      );

      const params = new URLSearchParams();

      if (bloodGroup) {
        params.set("bloodGroup", bloodGroup);
      }

      if (selectedDistrict) {
        params.set("district", selectedDistrict.name);
      }

      if (selectedUpazila) {
        params.set("upazila", selectedUpazila.name);
      }

      const result = await apiRequest<DonorSearchResponse>(
        `/api/donors/search?${params.toString()}`
      );

      setDonors(result.donors || []);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to search donors. Please try again."
      );
    } finally {
      setSearching(false);
    }
  };

  const handleReset = () => {
    setBloodGroup("");
    setDistrict("");
    setUpazila("");
    setDonors([]);
    setHasSearched(false);
  };

  const inputClass =
    "w-full rounded-xl border border-gray-200 bg-white px-4 py-3.5 text-sm text-gray-800 outline-none transition focus:border-[#C8102E] focus:ring-2 focus:ring-red-100 disabled:bg-gray-100 dark:border-white/10 dark:bg-[#181818] dark:text-gray-200 dark:focus:border-red-500 dark:focus:ring-red-900/40 dark:disabled:bg-[#303030]";

  return (
    <main className="min-h-screen bg-[#FFF8F9] text-gray-900 transition-colors duration-300 dark:bg-[#111111] dark:text-gray-100">
      <section className="relative overflow-hidden bg-gradient-to-r from-[#FFF5F5] via-white to-[#FFE5E8] px-5 py-16 transition-colors duration-300 dark:from-[#080808] dark:via-[#1D1D1D] dark:to-[#35151D] sm:px-8 lg:py-20">
        <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full border-[45px] border-[#C8102E]/[0.05] dark:border-white/[0.06]" />

        <div className="pointer-events-none absolute -bottom-32 -left-20 h-80 w-80 rounded-full border-[50px] border-[#C8102E]/[0.05] dark:border-white/[0.06]" />

        <div className="relative mx-auto max-w-7xl">
          <Link
            href="/"
            className="text-sm font-semibold text-[#C8102E] transition hover:underline dark:text-red-300"
          >
            ← Back to Home
          </Link>

          <div className="mx-auto mt-8 max-w-3xl text-center">
            <span className="inline-flex rounded-full border border-red-100 bg-white px-5 py-2 text-xs font-bold uppercase tracking-widest text-[#C8102E] shadow-sm dark:border-white/10 dark:bg-[#252525] dark:text-red-300">
              Find Blood Donors
            </span>

            <h1 className="mt-6 text-4xl font-extrabold leading-tight text-[#252525] dark:text-white sm:text-5xl">
              Find a Blood Donor.
              <br />
              <span className="text-[#C8102E] dark:text-red-400">
                Help Save a Life.
              </span>
            </h1>

            <p className="mx-auto mt-5 max-w-2xl text-base leading-8 text-gray-600 dark:text-gray-300">
              Search for active blood donors across Bangladesh by blood group
              and location. Your search could connect someone with a
              life-saving donation.
            </p>
          </div>
        </div>
      </section>

      <section className="px-5 py-14 sm:px-8">
        <div className="mx-auto max-w-5xl">
          <div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-lg shadow-red-100/40 transition-colors duration-300 dark:border-white/10 dark:bg-[#202124] dark:shadow-black/20 sm:p-9">
            <div className="mb-7">
              <p className="text-sm font-bold uppercase tracking-widest text-[#C8102E] dark:text-red-400">
                Donor Search
              </p>

              <h2 className="mt-2 text-2xl font-extrabold text-[#252525] dark:text-white">
                Search Available Donors
              </h2>

              <p className="mt-2 text-sm leading-6 text-gray-500 dark:text-gray-400">
                Select at least one filter to find matching donors.
              </p>
            </div>

            <form onSubmit={handleSearch}>
              <div className="grid gap-5 md:grid-cols-3">
                <div>
                  <label
                    htmlFor="bloodGroup"
                    className="mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-300"
                  >
                    Blood Group
                  </label>

                  <select
                    id="bloodGroup"
                    value={bloodGroup}
                    onChange={(event) => setBloodGroup(event.target.value)}
                    className={inputClass}
                  >
                    <option value="">All Blood Groups</option>

                    {bloodGroups.map((group) => (
                      <option key={group} value={group}>
                        {group}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="district"
                    className="mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-300"
                  >
                    District
                  </label>

                  <select
                    id="district"
                    value={district}
                    onChange={(event) => {
                      setDistrict(event.target.value);
                      setUpazila("");
                    }}
                    disabled={locationLoading}
                    className={inputClass}
                  >
                    <option value="">
                      {locationLoading ? "Loading..." : "All Districts"}
                    </option>

                    {districts.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="upazila"
                    className="mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-300"
                  >
                    Upazila
                  </label>

                  <select
                    id="upazila"
                    value={upazila}
                    onChange={(event) => setUpazila(event.target.value)}
                    disabled={!district || upazilas.length === 0}
                    className={inputClass}
                  >
                    <option value="">All Upazilas</option>

                    {upazilas.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <button
                  type="submit"
                  disabled={searching || locationLoading}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#C8102E] px-6 py-4 text-sm font-bold text-white shadow-lg shadow-red-100 transition hover:-translate-y-0.5 hover:bg-[#A50D25] disabled:cursor-not-allowed disabled:opacity-60 dark:shadow-none"
                >
                  {searching ? "Searching Donors..." : "⌕ Search Donors"}
                </button>

                <button
                  type="button"
                  onClick={handleReset}
                  className="rounded-xl border border-gray-200 px-7 py-4 text-sm font-bold text-gray-600 transition hover:border-[#C8102E] hover:text-[#C8102E] dark:border-white/10 dark:bg-[#181818] dark:text-gray-300 dark:hover:border-red-800 dark:hover:text-red-300"
                >
                  Reset Filters
                </button>
              </div>
            </form>
          </div>

          <div className="mt-12">
            {hasSearched && (
              <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-bold uppercase tracking-widest text-[#C8102E] dark:text-red-400">
                    Search Results
                  </p>

                  <h2 className="mt-2 text-2xl font-extrabold text-[#252525] dark:text-white">
                    {searching
                      ? "Finding Donors..."
                      : `${donors.length} Donors Found`}
                  </h2>
                </div>
              </div>
            )}

            {searching && (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {[1, 2, 3].map((item) => (
                  <div
                    key={item}
                    className="animate-pulse rounded-2xl border border-gray-100 bg-white p-6 dark:border-white/10 dark:bg-[#202124]"
                  >
                    <div className="mx-auto h-20 w-20 rounded-full bg-gray-200 dark:bg-gray-700" />
                    <div className="mx-auto mt-5 h-4 w-32 rounded bg-gray-200 dark:bg-gray-700" />
                    <div className="mx-auto mt-3 h-4 w-20 rounded bg-gray-100 dark:bg-gray-800" />
                    <div className="mt-6 h-12 rounded-xl bg-gray-100 dark:bg-gray-800" />
                  </div>
                ))}
              </div>
            )}

            {!searching && hasSearched && donors.length > 0 && (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {donors.map((donor) => (
                  <article
                    key={donor._id}
                    className="group rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-red-100 hover:shadow-lg hover:shadow-red-100/40 dark:border-white/10 dark:bg-[#202124] dark:hover:border-red-900 dark:hover:shadow-black/20"
                  >
                    <div className="flex items-center gap-4">
                      {donor.image ? (
                        <Image
                          src={donor.image}
                          alt={donor.name}
                          width={72}
                          height={72}
                          unoptimized
                          className="h-[72px] w-[72px] rounded-full border-2 border-red-100 object-cover dark:border-red-900"
                        />
                      ) : (
                        <div className="flex h-[72px] w-[72px] shrink-0 items-center justify-center rounded-full bg-[#FFF1F3] text-2xl font-extrabold text-[#C8102E] dark:bg-red-950 dark:text-red-300">
                          {donor.name.charAt(0).toUpperCase()}
                        </div>
                      )}

                      <div className="min-w-0">
                        <h3 className="truncate text-lg font-bold text-[#252525] dark:text-white">
                          {donor.name}
                        </h3>

                        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                          Active Donor
                        </p>
                      </div>
                    </div>

                    <div className="mt-6 flex items-center justify-between rounded-xl bg-[#FFF1F3] px-4 py-3 dark:bg-[#35151D]">
                      <span className="text-sm font-semibold text-gray-600 dark:text-gray-300">
                        Blood Group
                      </span>

                      <span className="text-xl font-extrabold text-[#C8102E] dark:text-red-300">
                        {donor.bloodGroup}
                      </span>
                    </div>

                    <div className="mt-5 space-y-3">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wide text-gray-400 dark:text-gray-500">
                          District
                        </p>

                        <p className="mt-1 text-sm font-semibold text-gray-700 dark:text-gray-200">
                          {donor.district}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wide text-gray-400 dark:text-gray-500">
                          Upazila
                        </p>

                        <p className="mt-1 text-sm font-semibold text-gray-700 dark:text-gray-200">
                          {donor.upazila}
                        </p>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}

            {!searching && hasSearched && donors.length === 0 && (
              <div className="rounded-3xl border border-dashed border-red-200 bg-white px-6 py-14 text-center dark:border-red-900 dark:bg-[#202124]">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#FFF1F3] text-3xl text-[#C8102E] dark:bg-red-950 dark:text-red-300">
                  ♥
                </div>

                <h3 className="mt-5 text-xl font-extrabold text-[#252525] dark:text-white">
                  No Donors Found
                </h3>

                <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-gray-500 dark:text-gray-400">
                  We couldn&apos;t find any active donors matching your search.
                  Try another blood group or location.
                </p>
              </div>
            )}

            {!hasSearched && (
              <div className="py-10 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#FFF1F3] text-3xl text-[#C8102E] dark:bg-red-950 dark:text-red-300">
                  ♥
                </div>

                <h3 className="mt-5 text-xl font-bold text-[#252525] dark:text-white">
                  Every Search Can Save a Life
                </h3>

                <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-gray-500 dark:text-gray-400">
                  Choose a blood group or location above to find active blood
                  donors near you.
                </p>
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}