import type { FormEvent } from "react";

interface SearchFiltersProps {
  onSearch: (price: number, type: string, bedrooms: number) => void;
  types: string[];
}

export default function SearchFilters({
  onSearch, types
}: SearchFiltersProps) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    onSearch(
      Number(data.get("price")),
      String(data.get("type") || ""),
      Number(data.get("bedrooms"))
    );
  }

  return (
    <form
      role="search"
      aria-label="Property search filters"
      onSubmit={handleSubmit}
      className="flex flex-wrap items-end gap-4 rounded-xl border bg-white p-5"
    >
      <div className="flex flex-col gap-2">
        <label htmlFor="price">Min Price</label>
        <select id="price" name="price" className="rounded border p-2">
          <option value="0">Any</option>
          <option value="500000">$500,000</option>
          <option value="750000">$750,000</option>
          <option value="900000">$900,000</option>
          <option value="1000000">$1,000,000</option>
        </select>
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="type">Property Type</label>
        <select id="type" name="type" className="rounded border p-2">
          <option value="">Any</option>
          {types.map(type => (
            <option key={type} value={type}>
              {type.replace(/-/g, " ")}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="bedrooms">Minimum Bedrooms</label>
        <select id="bedrooms" name="bedrooms" className="rounded border p-2">
          <option value="0">Any</option>
          <option value="1">1+</option>
          <option value="2">2+</option>
          <option value="3">3+</option>
        </select>
      </div>

      <button
        type="submit"
        className="rounded bg-blue-700 px-5 py-2 text-white focus-visible:outline"
      >
        Search Properties
      </button>
    </form>
  );
}
