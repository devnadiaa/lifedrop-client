const steps = [
  {
    number: "01",
    icon: "👤",
    title: "Create Your Account",
    description: "Register as a donor and complete your blood donor profile.",
  },
  {
    number: "02",
    icon: "🔎",
    title: "Find Blood or Requests",
    description: "Search for donors or explore pending blood donation requests.",
  },
  {
    number: "03",
    icon: "❤️",
    title: "Make a Difference",
    description: "Connect with people and help save lives through blood donation.",
  },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="bg-[#FFF8F9] px-6 py-16 sm:py-20">
      <div className="mx-auto max-w-7xl">
        <div className="text-center">
          <span className="text-sm font-bold uppercase tracking-widest text-[#C8102E]">
            Simple Process
          </span>

          <h2 className="mt-4 text-4xl font-extrabold text-[#252525]">
            How <span className="text-[#C8102E]">LifeDrop</span> Works
          </h2>

          <p className="mt-5 text-gray-500">
            Three simple steps to become part of something meaningful.
          </p>
        </div>

        <div className="mt-12 grid gap-10 md:grid-cols-3">
          {steps.map((step) => (
            <div key={step.number} className="relative text-center">
              <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full border-4 border-red-100 bg-white text-4xl shadow-lg">
                {step.icon}
              </div>

              <span className="mt-7 block font-extrabold text-[#C8102E]">
                STEP {step.number}
              </span>

              <h3 className="mt-3 text-xl font-bold text-[#252525]">
                {step.title}
              </h3>

              <p className="mx-auto mt-4 max-w-xs leading-7 text-gray-500">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}