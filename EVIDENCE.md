## Chaos & Resilience Drill Log

Ahmed Farah · December 12, 2026 · Local Docker environment

### Drill 1 — Database disconnect and recovery

The page started with three listings. When I stopped PostgreSQL and refreshed, the heading and search controls stayed visible. The page showed “Service Temporarily Unavailable” and a Retry Connection button. After the database restarted, the alert disappeared and all three cards returned.

```text
docker compose -f docker-compose.prod.yml stop db
Container real_estate_postgres_prod Stopped
docker compose -f docker-compose.prod.yml start db
Container real_estate_postgres_prod Started
```

The screenshots show the outage and recovery before the accessibility updates. I used Tab to highlight the Retry Connection button and pressed Enter without refreshing the page. All three properties returned successfully.

### Drill 2 — Broken photo and API failure

I changed the photo URL for prop-101 to a broken link. The card for 1428 Elm Avenue showed “Property Photo Unavailable” in a gray 16:9 box. All three cards stayed aligned. The fallback code changes only the image source and keeps the original alt attribute. I restored the original URL. PostgreSQL returned `UPDATE 1` for each change.

The first test endpoint failed during the TLS connection. I switched to https://httpbin.org/status/500 and confirmed it returned HTTP 500. Job 2 retried about 2 seconds and 4 seconds after the preceding failures. Redis kept the failed job and PostgreSQL still listed all three properties.

**API log excerpt (UTC)**

```text
{"message":"Sync job started","jobId":"2"}
2026-12-13T05:52:13.915Z Sync attempt 1
2026-12-13T05:52:14.334Z Sync failed: HTTP 500 Attempt: 1
2026-12-13T05:52:16.351Z Sync attempt 2
2026-12-13T05:52:16.473Z Sync failed: HTTP 500 Attempt: 2
2026-12-13T05:52:20.507Z Sync attempt 3
2026-12-13T05:52:20.811Z Sync failed: HTTP 500 Attempt: 3

Job status: failed
Attempts: 3
prop-101 | Mid-Century Modern Villa
prop-102 | Downtown High-Rise Loft
prop-103 | Craftsman Family Residence
(3 rows)
```

I recreated the API using the original Compose file without the test override. The original environment had no RESO URL configured.

### Drill 3 — Keyboard and VoiceOver results

| Task | What I heard on my Mac | Result |
| --- | --- | --- |
| Landmarks | Featured Real Estate heading, property search filters and sponsored content | Pass |
| Filters | Min Price and Property Type labels | Pass |
| Sponsor | Sponsored, Pacific Coast Mortgage and the new-tab announcement | Pass |
| Property card | Price, title, address, bedrooms, bathrooms and square footage | Pass |
| Favorite | The toggle changed from “not pressed” to “pressed” when I pressed Space. | Pass |

### Screenshots

![Three listings before the outage](drill-images/before.webp)

![The alert and Retry Connection button during the outage](drill-images/outage.webp)

![All three listings after recovery](drill-images/recovery.webp)

![The gray photo placeholder on the right at 1428 Elm Avenue](drill-images/fallback.webp)
