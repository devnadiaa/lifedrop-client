import Link from "next/link";

export default function CallToAction() {
  return (
    <section className="bg-white px-6 py-16">
      <div className="mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-[#C8102E] px-8 py-16 text-center shadow-xl shadow-red-100 md:px-16">
        <span className="text-4xl">♥</span>

        <h2 className="mt-5 text-3xl font-extrabold text-white md:text-5xl">
          Someone Needs Your Help Today
        </h2>

        <p className="mx-auto mt-6 max-w-2xl leading-8 text-red-100">
          Your decision to donate blood can give someone another chance
          at life. Join the LifeDrop community today.
        </p>

        <Link
          href="/register"
          className="mt-9 inline-flex rounded-full bg-white px-9 py-4 font-bold text-[#C8102E] transition hover:-translate-y-1 hover:bg-red-50"
        >
          Join LifeDrop Today →
        </Link>
      </div>
    </section>
  );
}
