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

  const inputClass =
    "w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-[#C8102E] focus:bg-white focus:ring-2 focus:ring-red-100 dark:border-gray-600 dark:bg-[#303030] dark:text-gray-200 dark:placeholder:text-gray-500 dark:focus:border-red-500 dark:focus:bg-[#383838] dark:focus:ring-red-900";

  const labelClass =
    "mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-300";

  return (
    <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition-colors duration-300 dark:border-gray-700 dark:bg-[#252525] sm:p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold text-[#252525] dark:text-white">
            Find Blood Requests
          </h2>

          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Search and filter requests to find someone you can help.
          </p>
        </div>

        {hasFilters && (
          <button
            type="button"
            onClick={onClear}
            className="text-sm font-bold text-[#C8102E] transition hover:text-[#A50D25] focus:outline-none focus:ring-2 focus:ring-red-200 dark:text-red-400 dark:hover:text-red-300 dark:focus:ring-red-900"
          >
            Clear Filters
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="md:col-span-1">
          <label htmlFor="request-search" className={labelClass}>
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
              className={`${inputClass} pl-11 pr-4`}
            />
          </div>
        </div>

        <div>
          <label htmlFor="blood-filter" className={labelClass}>
            Blood Group
          </label>

          <select
            id="blood-filter"
            value={bloodGroup}
            onChange={(event) => onBloodGroupChange(event.target.value)}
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
          <label htmlFor="district-filter" className={labelClass}>
            District
          </label>

          <select
            id="district-filter"
            value={district}
            onChange={(event) => onDistrictChange(event.target.value)}
            className={inputClass}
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