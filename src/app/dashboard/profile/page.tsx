"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { authClient } from "@/lib/auth-client";
import { apiRequest } from "@/lib/api";
import { toast } from "react-toastify";

type Profile = {
  name: string;
  email: string;
  image?: string;
  role: string;
  status: string;
  bloodGroup?: string;
  district?: string;
  upazila?: string;
};

type ProfileResponse = {
  success: boolean;
  profile: Profile;
};

type ProfileForm = {
  name: string;
  image: string;
  bloodGroup: string;
  district: string;
  upazila: string;
};

const initialForm: ProfileForm = {
  name: "",
  image: "",
  bloodGroup: "",
  district: "",
  upazila: "",
};

export default function ProfilePage() {
  const { data: session, isPending } = authClient.useSession();

  const [profile, setProfile] = useState<Profile | null>(null);
  const [form, setForm] = useState<ProfileForm>(initialForm);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isPending || !session?.user) return;

    const loadProfile = async () => {
      try {
        const tokenResult = await authClient.token();
        const token = tokenResult.data?.token;

        if (!token) {
          throw new Error("Authentication required.");
        }

        const result = await apiRequest<ProfileResponse>(
          "/api/private/profile",
          {
            token,
            cache: "no-store",
          }
        );

        setProfile(result.profile);

        setForm({
          name: result.profile.name || "",
          image: result.profile.image || "",
          bloodGroup: result.profile.bloodGroup || "",
          district: result.profile.district || "",
          upazila: result.profile.upazila || "",
        });
      } catch (error) {
        toast.error(
          error instanceof Error
            ? error.message
            : "Could not load profile."
        );
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, [isPending, session]);

  const handleChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleEdit = () => {
    if (!profile) return;

    setForm({
      name: profile.name || "",
      image: profile.image || "",
      bloodGroup: profile.bloodGroup || "",
      district: profile.district || "",
      upazila: profile.upazila || "",
    });

    setEditing(true);
  };

  const handleCancel = () => {
    if (!profile) return;

    setForm({
      name: profile.name || "",
      image: profile.image || "",
      bloodGroup: profile.bloodGroup || "",
      district: profile.district || "",
      upazila: profile.upazila || "",
    });

    setEditing(false);
  };

  const handleSave = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!editing) return;

    setSaving(true);

    try {
      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        throw new Error("Authentication required.");
      }

      const result = await apiRequest<ProfileResponse>(
        "/api/private/profile",
        {
          method: "PATCH",
          token,
          body: JSON.stringify(form),
        }
      );

      if (!result.profile) {
        throw new Error("Could not update profile.");
      }

      setProfile(result.profile);

      setForm({
        name: result.profile.name || "",
        image: result.profile.image || "",
        bloodGroup: result.profile.bloodGroup || "",
        district: result.profile.district || "",
        upazila: result.profile.upazila || "",
      });

      setEditing(false);

      toast.success("Profile updated successfully.");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not update profile."
      );
    } finally {
      setSaving(false);
    }
  };

  if (isPending || loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-red-100 border-t-[#C8102E] dark:border-[#444] dark:border-t-red-500" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="rounded-2xl border border-gray-100 bg-white p-8 text-center dark:border-[#383838] dark:bg-[#252525]">
        <h2 className="text-xl font-bold text-gray-800 dark:text-white">
          Profile not available
        </h2>
        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
          We could not load your profile information.
        </p>
      </div>
    );
  }

  const inputClass =
    "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-[#C8102E] focus:ring-2 focus:ring-red-100 disabled:cursor-not-allowed disabled:bg-gray-50 disabled:text-gray-500 dark:border-[#444] dark:bg-[#1d1d1d] dark:text-white dark:placeholder:text-gray-500 dark:focus:border-red-500 dark:focus:ring-red-950 dark:disabled:bg-[#303030] dark:disabled:text-gray-400";

  const labelClass =
    "mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-300";

  return (
    <div className="mx-auto max-w-4xl space-y-6 pb-8 transition-colors duration-300">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#9F0D25] via-[#C8102E] to-[#E23B50] px-6 py-8 text-white shadow-xl shadow-red-900/10 transition-colors duration-300 dark:from-[#181818] dark:via-[#291116] dark:to-[#49101d] sm:px-9 sm:py-9">
        <div className="pointer-events-none absolute -right-12 -top-20 h-64 w-64 rounded-full border-[35px] border-white/10" />
        <div className="pointer-events-none absolute -bottom-24 right-40 h-52 w-52 rounded-full bg-white/5" />
        <div className="pointer-events-none absolute bottom-0 right-8 text-8xl font-black text-white/[0.07] sm:text-9xl">
          ◉
        </div>

        <div className="relative z-10 flex flex-wrap items-center justify-between gap-5">
          <div>
            <span className="inline-flex rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold uppercase tracking-wider text-red-50">
              Account Settings
            </span>

            <h1 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl">
              My Profile
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-7 text-red-50 sm:text-base">
              View and manage your personal information and keep your
              LifeDrop profile up to date.
            </p>
          </div>

          {!editing && (
            <button
              type="button"
              onClick={handleEdit}
              className="relative z-10 cursor-pointer rounded-xl bg-[#C8102E] px-6 py-3 text-sm font-extrabold text-white shadow-lg transition hover:bg-[#A30D25]"
            >
              Edit Profile
            </button>
          )}
        </div>
      </section>

      <div className="overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-sm transition-colors duration-300 dark:border-[#383838] dark:bg-[#252525]">
        <div className="relative overflow-hidden border-b border-gray-100 px-6 py-8 transition-colors duration-300 dark:border-[#383838] sm:px-8">
          <div className="pointer-events-none absolute -right-10 -top-16 h-48 w-48 rounded-full bg-red-50/70 dark:bg-red-950/20" />

          <div className="relative flex flex-wrap items-center gap-5">
            <div className="relative flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-4 border-red-100 bg-red-50 text-3xl font-extrabold text-[#C8102E] dark:border-[#54202b] dark:bg-[#3a2027] dark:text-red-400">
              {profile.image ? (
                <Image
                  src={profile.image}
                  alt={profile.name}
                  fill
                  unoptimized
                  className="object-cover"
                />
              ) : (
                profile.name?.charAt(0).toUpperCase()
              )}
            </div>

            <div className="min-w-0">
              <h2 className="text-2xl font-extrabold text-gray-900 dark:text-white">
                {profile.name}
              </h2>

              <p className="mt-2 break-all text-sm text-gray-500 dark:text-gray-400">
                {profile.email}
              </p>

              <div className="mt-4 flex flex-wrap gap-2">
                <span className="rounded-full bg-red-50 px-4 py-1.5 text-xs font-bold capitalize text-[#C8102E] dark:bg-[#3a2027] dark:text-red-300">
                  {profile.role}
                </span>

                <span className="rounded-full bg-green-50 px-4 py-1.5 text-xs font-bold capitalize text-green-700 dark:bg-green-950/50 dark:text-green-300">
                  {profile.status}
                </span>
              </div>
            </div>
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-7 p-6 sm:p-8">
          <div>
            <h3 className="text-lg font-extrabold text-gray-900 dark:text-white">
              Personal Information
            </h3>

            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Your account information and contact details.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className={labelClass}>Full Name</label>
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                disabled={!editing}
                required
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Email Address</label>
              <input
                value={profile.email}
                disabled
                className={inputClass}
              />
              <p className="mt-2 text-xs text-gray-400 dark:text-gray-500">
                Email address cannot be changed.
              </p>
            </div>

            <div>
              <label className={labelClass}>Profile Image URL</label>
              <input
                name="image"
                type="url"
                value={form.image}
                onChange={handleChange}
                disabled={!editing}
                placeholder="https://example.com/image.jpg"
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Blood Group</label>
              <select
                name="bloodGroup"
                value={form.bloodGroup}
                onChange={handleChange}
                disabled={!editing}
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
                name="district"
                value={form.district}
                onChange={handleChange}
                disabled={!editing}
                placeholder="Enter district"
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Upazila</label>
              <input
                name="upazila"
                value={form.upazila}
                onChange={handleChange}
                disabled={!editing}
                placeholder="Enter upazila"
                className={inputClass}
              />
            </div>
          </div>

          {editing && (
            <div className="flex flex-wrap justify-end gap-3 border-t border-gray-100 pt-6 dark:border-[#383838]">
              <button
                type="button"
                onClick={handleCancel}
                disabled={saving}
                className="rounded-xl border border-gray-200 px-6 py-3 text-sm font-bold text-gray-600 transition hover:bg-gray-50 disabled:opacity-60 dark:border-[#444] dark:text-gray-300 dark:hover:bg-[#303030]"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-[#C8102E] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#A30D25] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}