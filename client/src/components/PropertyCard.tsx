import { useState } from "react";

import type { Property } from "../types";

interface PropertyCardProps {
  property: Property;
}

export default function PropertyCard({
  property,
}: PropertyCardProps) {
  const [favorite, setFavorite] = useState(
    () => localStorage.getItem("favorite-" + property.id) === "true"
  );

  function toggleFavorite() {
    const next = !favorite;
    setFavorite(next);
    localStorage.setItem("favorite-" + property.id, String(next));
  }

  return (
    <article className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-md">
      <img
        src={property.imageUrl}
        onError={(event) => {
          const fallback = "data:image/svg+xml," + encodeURIComponent(
            '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450"><rect width="100%" height="100%" fill="#e2e8f0"/><text x="50%" y="50%" text-anchor="middle" fill="#475569" font-size="24">Property Photo Unavailable</text></svg>'
          );
          if (event.currentTarget.src !== fallback) {
            event.currentTarget.src = fallback;
          }
        }}
        alt={property.imageAlt}
        loading="lazy"
        className="aspect-video w-full bg-gray-100 object-cover"
      />

      <div className="space-y-3 p-5">
        <p className="text-2xl font-bold text-blue-800">
          ${property.price.toLocaleString()}
        </p>

        <h3 className="text-xl font-bold">
          {property.title}
        </h3>

        <p className="text-gray-600">
          {property.address}, {property.city}
        </p>

        <ul className="flex flex-wrap gap-3 text-sm text-gray-700">
          <li>{property.bedrooms} beds</li>
          <li>{property.bathrooms} baths</li>
          <li>{property.squareFeet.toLocaleString()} sq ft</li>
        </ul>

        <button
          type="button"
          aria-label={`${favorite ? "Saved" : "Save Favorite"} - ${property.address}`}
          aria-pressed={favorite}
          onClick={toggleFavorite}
          className="rounded border border-red-700 px-4 py-2 text-red-800 focus-visible:outline focus-visible:outline-2"
        >
          <span aria-hidden="true">{favorite ? "♥" : "♡"}</span>
          {favorite ? " Saved" : " Save Favorite"}
        </button>

        <details className="pt-2">
          <summary className="cursor-pointer rounded font-semibold text-blue-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700">
            View details for {property.address}
          </summary>

          <p className="mt-2 text-sm text-gray-700">
            Sample property located in {property.city}.
          </p>
        </details>
      </div>
    </article>
  );
}
