type DonationRequestFiltersProps = {
  search: string;
  bloodGroup: string;
  district: string;
  districts: string[];
  onSearchChange: (value: string) => void;
  onBloodGroupChange: (value: string) => void;
  onDistrictChange: (value: string) => void;
  onClear: () => void;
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

export default function DonationRequestFilters({
  search,
  bloodGroup,
  district,
  districts,
  onSearchChange,
  onBloodGroupChange,
  onDistrictChange,
  onClear,
}: DonationRequestFiltersProps) {
  const hasFilters = Boolean(search || bloodGroup || district);

  return (
    <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold text-[#252525]">
            Find Blood Requests
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Search and filter requests to find someone you can help.
          </p>
        </div>

        {hasFilters && (
          <button
            type="button"
            onClick={onClear}
            className="text-sm font-bold text-[#C8102E] transition hover:text-[#A50D25]"
          >
            Clear Filters
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="md:col-span-1">
          <label
            htmlFor="request-search"
            className="mb-2 block text-sm font-semibold text-gray-700"
          >
            Search
          </label>

          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
              ⌕
            </span>

            <input
              id="request-search"
              type="search"
              value={search}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Recipient or hospital name"
              className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-[#C8102E] focus:bg-white focus:ring-2 focus:ring-red-100"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="blood-filter"
            className="mb-2 block text-sm font-semibold text-gray-700"
          >
            Blood Group
          </label>

          <select
            id="blood-filter"
            value={bloodGroup}
            onChange={(event) => onBloodGroupChange(event.target.value)}
            className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none transition focus:border-[#C8102E] focus:bg-white focus:ring-2 focus:ring-red-100"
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
            htmlFor="district-filter"
            className="mb-2 block text-sm font-semibold text-gray-700"
          >
            District
          </label>

          <select
            id="district-filter"
            value={district}
            onChange={(event) => onDistrictChange(event.target.value)}
            className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none transition focus:border-[#C8102E] focus:bg-white focus:ring-2 focus:ring-red-100"
          >
            <option value="">All Districts</option>

            {districts.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>
      </div>
    </section>
  );
}