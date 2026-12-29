/**
 * Shared cache in front of the two Stormglass calls trip planning makes.
 *
 * Stormglass's free tier allows about 50 requests a day for the whole app, and
 * one trip plan spends two of them. Without a cache, a handful of people
 * checking the same popular spot would exhaust the day's allowance by
 * mid-morning. A forecast for a place and day is the same whoever asks, so it
 * is fetched once and reused across users.
 *
 * Two details keep the quota accounting honest:
 *
 *  1. Coordinates are rounded to two decimals (about 1 km) before both the
 *     cache key and the upstream request, so nearby lookups share an entry and
 *     the cached data is exactly what was asked for.
 *  2. Freshness comes from a time bucket in the cache key rather than from
 *     `revalidate`. A revalidating entry is refreshed in the background, where
 *     the caller can't see that an upstream request was spent; a new bucket is
 *     a plain miss, fetched inline, so `fresh` is always accurate.
 *
 * Failed fetches throw and are never cached.
 */

import { unstable_cache } from "next/cache";
import { getMarineForecast, getTideExtremes, type ForecastHour, type TideExtreme } from "@/lib/stormglass";

const HOUR_S = 3600;
const DAY_S = 24 * HOUR_S;

/** Marine forecasts are reissued every few hours; three keeps a rating current without refetching per click. */
const FORECAST_BUCKET_MS = 3 * HOUR_S * 1000;

export type Cached<T> = {
  data: T;
  /** True when this call spent a Stormglass request rather than reading the cache. */
  fresh: boolean;
};

function roundCoord(value: number): number {
  return Math.round(value * 100) / 100;
}

export async function getCachedMarineForecast(
  lat: number,
  lng: number,
  startISO: string,
  endISO: string
): Promise<Cached<ForecastHour[]>> {
  let fresh = false;
  const bucket = Math.floor(Date.now() / FORECAST_BUCKET_MS);

  const cached = unstable_cache(
    async (cLat: number, cLng: number, start: string, end: string) => {
      fresh = true;
      return getMarineForecast(cLat, cLng, start, end);
    },
    ["stormglass-forecast-v1", String(bucket)],
    // Entries are unreachable once their bucket has passed; this just lets them expire.
    { revalidate: DAY_S }
  );

  const data = await cached(roundCoord(lat), roundCoord(lng), startISO, endISO);
  return { data, fresh };
}

/** Tide extremes are astronomical predictions, so they don't go stale the way a forecast does. */
export async function getCachedTideExtremes(
  lat: number,
  lng: number,
  startISO: string,
  endISO: string
): Promise<Cached<TideExtreme[]>> {
  let fresh = false;

  const cached = unstable_cache(
    async (cLat: number, cLng: number, start: string, end: string) => {
      fresh = true;
      return getTideExtremes(cLat, cLng, start, end);
    },
    ["stormglass-tides-v1"],
    { revalidate: 30 * DAY_S }
  );

  const data = await cached(roundCoord(lat), roundCoord(lng), startISO, endISO);
  return { data, fresh };
}
