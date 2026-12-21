import type { Sponsor } from "../types";

interface SponsorBannerProps {
  sponsor: Sponsor;
}

export default function SponsorBanner({
  sponsor,
}: SponsorBannerProps) {
  return (
    <aside
      aria-label="Sponsored Content"
      className="rounded-xl border border-blue-200 bg-blue-50 p-6"
    >
      <p className="font-bold">Sponsored</p>

      <h2 className="mt-3 text-2xl font-bold text-blue-900">
        {sponsor.name}
      </h2>

      <p className="mt-2">
        Explore home financing options.
      </p>

      <a
        href={sponsor.website}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Check Eligibility: ${sponsor.name} (opens in a new tab)`}
        className="mt-4 inline-block rounded bg-blue-800 px-5 py-3 text-white focus-visible:outline"
      >
        Check Eligibility
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    </aside>
  );
}
