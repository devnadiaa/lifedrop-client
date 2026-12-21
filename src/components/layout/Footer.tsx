import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-[#252525] text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-14 md:grid-cols-3">

        <div>
          <h2 className="text-2xl font-bold">
            Life<span className="text-[#E63946]">Drop</span>
          </h2>

          <p className="mt-4 max-w-sm text-sm leading-7 text-gray-300">
            Give Blood • Save Lives. Connecting blood donors with people
            in need and building a healthier Bangladesh together.
          </p>
        </div>

        <div>
          <h3 className="mb-4 text-lg font-semibold">Quick Links</h3>

          <div className="flex flex-col gap-3 text-sm text-gray-300">
            <Link href="/">Home</Link>
            <Link href="/donation-requests">Donation Requests</Link>
            <Link href="/search-donors">Find Blood Donors</Link>
            <Link href="/funding">Funding</Link>
          </div>
        </div>

        <div>
          <h3 className="mb-4 text-lg font-semibold">Contact Us</h3>

          <div className="space-y-3 text-sm text-gray-300">
            <p>Dhaka, Bangladesh</p>
            <p>LifeDrop — Give Blood, Save Lives</p>
            <a href="mailto:info@lifedrop.com">
              info@lifedrop.com
            </a>
          </div>
        </div>
      </div>

      <div className="border-t border-gray-700 px-6 py-5 text-center text-sm text-gray-400">
        © 2026 LifeDrop. All rights reserved.
      </div>
    </footer>
  );
}