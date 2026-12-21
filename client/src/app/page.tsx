
"use client";

import { useState, useEffect } from "react";
import PropertyCard from "../components/PropertyCard";
import SponsorBanner from "../components/SponsorBanner";
import SearchFilters from "../components/SearchFilters";
import type { Property, Sponsor } from "../types";



const sponsor: Sponsor = {
  id: "sponsor-1",
  name: "Pacific Coast Mortgage",
  website: "https://example.com",
};

export default function Home() {
  
  const [properties, setProperties] = useState<Property[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchProperties = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(
        "http://localhost:5000/api/properties",
        { signal: AbortSignal.timeout(10000) }
      );

      if (!response.ok) {
        throw new Error("Database unavailable");
      }

      const data = await response.json();
      if (!Array.isArray(data)) {
        throw new Error("Invalid response");
      }

      setProperties(data.map((property) => ({
        ...property,
        address: property.address?.street ?? "",
        city: [
          property.address?.city,
          property.address?.state,
          property.address?.zipCode
        ].filter(Boolean).join(", ")
      })));
    } catch {
      setProperties([]);
      setError(
        "Unable to load property listings right now. Our database may be temporarily offline."
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void fetchProperties();
  }, []);


  const [minBedrooms, setMinBedrooms] = useState(0);
  const [minPrice, setMinPrice] = useState(0);
  const [propertyType, setPropertyType] = useState("");

  const filteredProperties = properties
    .filter(property =>
      property.bedrooms >= minBedrooms &&
      property.price >= minPrice &&
      (!propertyType || property.propertyType === propertyType)
    )
    .sort((a, b) => a.id.localeCompare(b.id));

  return (
    <main id="main-content" className="min-h-screen bg-gray-50 px-5 py-10 text-gray-900">
      <div className="mx-auto max-w-6xl space-y-10">
        <header className="space-y-3">
          <h1 className="text-3xl font-extrabold tracking-tight md:text-5xl">
            Featured Real Estate
          </h1>
          <p className="text-lg text-gray-600">
            Browse sample homes in your neighborhood.
          </p>
        </header>

        <section aria-label="Property search">
          <SearchFilters
            types={Array.from(new Set(
              properties.map(p => p.propertyType).filter(Boolean)
            ))}
            onSearch={(price, type, bedrooms) => {
              setMinPrice(price);
              setPropertyType(type);
              setMinBedrooms(bedrooms);
            }}
          />
        </section>

        
      {isLoading && (
        <p role="status">Loading properties...</p>
      )}

      {error && (
        <div
          role="alert"
          aria-live="assertive"
          className="my-6 rounded-lg border border-red-300 bg-red-50 p-4 text-red-900"
        >
          <h3 className="font-bold">
            Service Temporarily Unavailable
          </h3>
          <p>{error}</p>
          <button
            type="button"
            onClick={fetchProperties}
            className="mt-3 rounded-md bg-red-800 px-4 py-2 text-white focus-visible:ring-2"
          >
            Retry Connection
          </button>
        </div>
      )}

<section aria-labelledby="properties-heading">
          <h2
            id="properties-heading"
            className="mb-3 text-2xl font-bold"
          >
            Available Properties
          </h2>

          <p role="status" className="mb-6 text-gray-600">
            {filteredProperties.length} properties found
          </p>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredProperties.map((property) => (
              <PropertyCard
                key={property.id}
                property={property}
              />
            ))}
          </div>
        </section>

        <SponsorBanner sponsor={sponsor} />
      </div>
    </main>
  );
}
