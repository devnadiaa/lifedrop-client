"use client";

import { useEffect, useState, FormEvent, ChangeEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { authClient } from "@/lib/auth-client";

type LocationItem = {
  id: string;
  name: string;
  district_id?: string;
};

type GeoResponse = {
  data?: LocationItem[];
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

export default function RegisterPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [avatar, setAvatar] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState("");
  const [bloodGroup, setBloodGroup] = useState("");
  const [district, setDistrict] = useState("");
  const [upazila, setUpazila] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [districts, setDistricts] = useState<LocationItem[]>([]);
  const [upazilas, setUpazilas] = useState<LocationItem[]>([]);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [locationLoading, setLocationLoading] = useState(true);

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

        const selectedUpazilas = (result[2]?.data || []).filter(
          (item) => item.district_id === district
        );

        setUpazilas(selectedUpazilas);
      } catch {
        toast.error("Could not load upazilas. Please try again.");
      }
    };

    loadUpazilas();
  }, [district]);

  const handleAvatarChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image size must be less than 5 MB.");
      return;
    }

    setAvatar(file);
    setAvatarPreview(URL.createObjectURL(file));
  };

  const uploadAvatar = async () => {
    if (!avatar) return "";

    const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;

    if (!apiKey) {
      throw new Error("Image upload configuration is missing.");
    }

    const formData = new FormData();
    formData.append("image", avatar);

    const response = await fetch(
      `https://api.imgbb.com/1/upload?key=${apiKey}`,
      {
        method: "POST",
        body: formData,
      }
    );

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error("Avatar upload failed. Please try again.");
    }

    return result.data.url;
  };

  const handleRegister = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (
      !name.trim() ||
      !email.trim() ||
      !bloodGroup ||
      !district ||
      !upazila ||
      !password ||
      !confirmPassword
    ) {
      toast.error("Please complete all required fields.");
      return;
    }

    if (password.length < 8) {
      toast.error("Password must be at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }

    if (!avatar) {
      toast.error("Please upload your profile photo.");
      return;
    }

    try {
      setLoading(true);
      setUploading(true);

      const avatarUrl = await uploadAvatar();

      setUploading(false);

      const selectedDistrict = districts.find(
        (item) => item.id === district
      );

      const selectedUpazila = upazilas.find(
        (item) => item.id === upazila
      );

      const { data, error } = await authClient.signUp.email({
        name: name.trim(),
        email: email.trim(),
        password,
        image: avatarUrl,
        ...({
          bloodGroup,
          district: selectedDistrict?.name || "",
          upazila: selectedUpazila?.name || "",
        }),
      });

      if (error) {
        toast.error(error.message || "Registration failed.");
        return;
      }

      if (data) {
        toast.success("Account created successfully! Welcome to LifeDrop.");
        router.push("/login");
        router.refresh();
      }
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
      setUploading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#FFF1F3] px-4 py-12 sm:px-6">
      <div className="mx-auto grid max-w-6xl overflow-hidden rounded-3xl bg-white shadow-xl lg:grid-cols-2">
        <div className="relative hidden min-h-[850px] flex-col justify-between overflow-hidden bg-[#FFF1F3] p-10 text-[#252525] lg:flex">
          <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full border-[45px] border-[#C8102E]/5" />
          <div className="absolute -bottom-32 -left-20 h-96 w-96 rounded-full border-[55px] border-[#C8102E]/5" />

          <div className="relative z-10">
            <span className="inline-flex rounded-full border border-red-100 bg-white px-4 py-2 text-sm font-bold tracking-wide text-[#C8102E] shadow-sm">
              JOIN THE LIFEDROP COMMUNITY
            </span>

            <h2 className="mt-7 text-[40px] font-extrabold leading-tight">
              Become a Donor.
              <br />
              Be Someone&apos;s
              <span className="text-[#C8102E]"> Reason to Smile.</span>
            </h2>

            <p className="mt-4 max-w-sm text-base leading-8 text-gray-600">
              Join LifeDrop and make a difference in someone&apos;s life. Create
              your donor account and help connect patients with the blood
              they urgently need.
            </p>

            <div className="mt-7 space-y-5">
              <div className="flex gap-4">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#C8102E] text-sm font-bold text-white">
                  01
                </span>
                <div>
                  <h3 className="font-bold text-[#252525]">
                    Personal Information
                  </h3>
                  <p className="mt-1 text-sm leading-6 text-gray-500">
                    Enter your full name and email address.
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#C8102E] text-sm font-bold text-white">
                  02
                </span>
                <div>
                  <h3 className="font-bold text-[#252525]">
                    Profile &amp; Location
                  </h3>
                  <p className="mt-1 text-sm leading-6 text-gray-500">
                    Upload your photo and select your blood group, district
                    and upazila.
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#C8102E] text-sm font-bold text-white">
                  03
                </span>
                <div>
                  <h3 className="font-bold text-[#252525]">
                    Secure Your Account
                  </h3>
                  <p className="mt-1 text-sm leading-6 text-gray-500">
                    Create and confirm your account password.
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#C8102E] text-sm font-bold text-white">
                  04
                </span>
                <div>
                  <h3 className="font-bold text-[#252525]">
                    You&apos;re Ready!
                  </h3>
                  <p className="mt-1 text-sm leading-6 text-gray-500">
                    Create your account and become a LifeDrop donor.
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-8 flex translate-y-6 -translate-x-4 justify-center">
              <Image
                src="/lifedrop-registration.png"
                alt="Blood donation illustration"
                width={900}
                height={550}
                priority
                className="h-[320px] w-full max-w-[580px] scale-110 object-contain"
              />
            </div>
          </div>

          <div className="relative z-10 rounded-2xl border border-red-100 bg-white p-5 shadow-sm">
            <p className="text-base font-bold text-[#C8102E]">
              &quot;Your one decision to donate blood can give someone a lifetime
              of memories.&quot;
            </p>
            <p className="mt-2 text-sm text-gray-500">
              Together, we can save more lives.
            </p>
          </div>
        </div>

        <div className="flex flex-col justify-center px-7 py-12 sm:px-12 lg:px-12">
          <Link href="/" className="mb-8 inline-flex w-fit items-center">
            <Image
              src="/lifedrop-logo.png"
              alt="LifeDrop Logo"
              width={170}
              height={60}
              priority
              className="h-auto w-40 object-contain"
            />
          </Link>

          <div className="mb-7">
            <p className="mb-3 text-sm font-bold uppercase tracking-widest text-[#C8102E]">
              Create Your Account
            </p>
            <h1 className="text-3xl font-extrabold tracking-tight text-[#252525] sm:text-4xl">
              Become a LifeDrop Donor
            </h1>
            <p className="mt-3 leading-7 text-gray-500">
              Complete the form below to join our community and help save
              lives.
            </p>
          </div>

          <form onSubmit={handleRegister} className="space-y-4">
            <div>
              <label
                htmlFor="name"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                Full Name
              </label>
              <input
                id="name"
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Enter your full name"
                autoComplete="name"
                required
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#C8102E] focus:ring-2 focus:ring-red-100"
              />
            </div>

            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                Email Address
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="Enter your email address"
                autoComplete="email"
                required
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#C8102E] focus:ring-2 focus:ring-red-100"
              />
            </div>

            <div>
              <label
                htmlFor="avatar"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                Profile Photo
              </label>
              <div className="flex items-center gap-4 rounded-xl border border-gray-200 p-3">
                {avatarPreview ? (
                  <Image
                    src={avatarPreview}
                    alt="Profile preview"
                    width={52}
                    height={52}
                    unoptimized
                    className="h-13 w-13 rounded-full object-cover"
                  />
                ) : (
                  <div className="flex h-13 w-13 items-center justify-center rounded-full bg-[#FFF1F3] text-xl text-[#C8102E]">
                    +
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <input
                    id="avatar"
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarChange}
                    required
                    className="w-full text-xs text-gray-500 file:mr-3 file:rounded-lg file:border-0 file:bg-[#FFF1F3] file:px-3 file:py-2 file:font-semibold file:text-[#C8102E]"
                  />
                  <p className="mt-1 text-xs text-gray-400">
                    Image file, maximum 5 MB
                  </p>
                </div>
              </div>
            </div>

            <div>
              <label
                htmlFor="bloodGroup"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                Blood Group
              </label>
              <select
                id="bloodGroup"
                value={bloodGroup}
                onChange={(event) => setBloodGroup(event.target.value)}
                required
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#C8102E] focus:ring-2 focus:ring-red-100"
              >
                <option value="">Select your blood group</option>
                {bloodGroups.map((group) => (
                  <option key={group} value={group}>
                    {group}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="district"
                  className="mb-2 block text-sm font-semibold text-gray-700"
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
                  required
                  disabled={locationLoading}
                  className="w-full rounded-xl border border-gray-200 bg-white px-3 py-3 text-sm outline-none transition focus:border-[#C8102E] focus:ring-2 focus:ring-red-100 disabled:bg-gray-100"
                >
                  <option value="">
                    {locationLoading ? "Loading..." : "Select district"}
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
                  className="mb-2 block text-sm font-semibold text-gray-700"
                >
                  Upazila
                </label>
                <select
                  id="upazila"
                  value={upazila}
                  onChange={(event) => setUpazila(event.target.value)}
                  required
                  disabled={!district || upazilas.length === 0}
                  className="w-full rounded-xl border border-gray-200 bg-white px-3 py-3 text-sm outline-none transition focus:border-[#C8102E] focus:ring-2 focus:ring-red-100 disabled:bg-gray-100"
                >
                  <option value="">Select upazila</option>
                  {upazilas.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Create a password"
                  autoComplete="new-password"
                  required
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 pr-20 text-sm outline-none transition focus:border-[#C8102E] focus:ring-2 focus:ring-red-100"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-[#C8102E] hover:underline"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="confirmPassword"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                Confirm Password
              </label>
              <div className="relative">
                <input
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(event) =>
                    setConfirmPassword(event.target.value)
                  }
                  placeholder="Confirm your password"
                  autoComplete="new-password"
                  required
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 pr-20 text-sm outline-none transition focus:border-[#C8102E] focus:ring-2 focus:ring-red-100"
                />
                <button
                  type="button"
                  onClick={() =>
                    setShowConfirmPassword(!showConfirmPassword)
                  }
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-[#C8102E] hover:underline"
                >
                  {showConfirmPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || uploading}
              className="w-full rounded-xl bg-[#C8102E] px-5 py-4 text-sm font-bold text-white shadow-lg shadow-red-100 transition hover:-translate-y-0.5 hover:bg-[#A50D25] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {uploading
                ? "Uploading Profile Photo..."
                : loading
                  ? "Creating Account..."
                  : "Create LifeDrop Account"}
            </button>
          </form>

          <p className="mt-7 text-center text-sm text-gray-500">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-bold text-[#C8102E] hover:underline"
            >
              Login Here
            </Link>
          </p>

          <Link
            href="/"
            className="mt-7 text-center text-sm font-medium text-gray-400 transition hover:text-[#C8102E]"
          >
            ← Back to Home
          </Link>
        </div>
      </div>
    </main>
  );
}
