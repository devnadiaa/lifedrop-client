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
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-red-100 border-t-[#C8102E]" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="rounded-2xl border border-gray-100 bg-white p-8 text-center">
        <h2 className="text-xl font-bold text-gray-800">
          Profile not available
        </h2>
        <p className="mt-2 text-sm text-gray-500">
          We could not load your profile information.
        </p>
      </div>
    );
  }

  const inputClass =
    "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#C8102E] focus:ring-2 focus:ring-red-100 disabled:cursor-not-allowed disabled:bg-gray-50 disabled:text-gray-500";

  const labelClass = "mb-2 block text-sm font-semibold text-gray-700";

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900">
            My Profile
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            View and manage your personal information.
          </p>
        </div>

        {!editing && (
          <button
            type="button"
            onClick={handleEdit}
            className="cursor-pointer rounded-xl bg-[#C8102E] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#A30D25]"
          >
            Edit Profile
          </button>
        )}
      </div>

      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="bg-gradient-to-r from-[#A30D25] to-[#E11D48] px-6 py-8 text-white">
          <div className="flex flex-wrap items-center gap-5">
            <div className="relative flex h-20 w-20 items-center justify-center overflow-hidden rounded-full border-4 border-white/30 bg-white text-3xl font-extrabold text-[#C8102E]">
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

            <div>
              <h2 className="text-2xl font-extrabold">
                {profile.name}
              </h2>

              <p className="mt-1 text-sm text-white/80">
                {profile.email}
              </p>

              <div className="mt-3 flex flex-wrap gap-2">
                <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold capitalize">
                  {profile.role}
                </span>

                <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold capitalize">
                  {profile.status}
                </span>
              </div>
            </div>
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-6 p-6 sm:p-8">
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
            <div className="flex flex-wrap justify-end gap-3 border-t border-gray-100 pt-5">
              <button
                type="button"
                onClick={handleCancel}
                disabled={saving}
                className="rounded-xl border border-gray-200 px-6 py-3 text-sm font-bold text-gray-600 transition hover:bg-gray-50"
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