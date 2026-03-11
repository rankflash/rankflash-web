/**
 * DataForSEO Labs API — App Competitors (who competes with our app on the same keywords).
 * Same credentials as main DataForSEO (DATAFORSEO_LOGIN, DATAFORSEO_PASSWORD).
 * Docs: https://docs.dataforseo.com/v3/dataforseo_labs/google/app_competitors/live
 *       https://docs.dataforseo.com/v3/dataforseo_labs/apple/app_competitors/live
 */

const DATAFORSEO_BASE = "https://api.dataforseo.com";

function getAuthHeader() {
  const login = process.env.DATAFORSEO_LOGIN?.trim();
  const password = process.env.DATAFORSEO_PASSWORD?.trim();
  if (!login || !password) return null;
  const cred = Buffer.from(`${login}:${password}`, "utf8").toString("base64");
  return `Basic ${cred}`;
}

/**
 * Call one Labs app_competitors/live endpoint.
 * @param {"apple" | "google"} store
 * @param {{ app_id: string, location_code?: number, language_code?: string, limit?: number }} opts
 * @returns {{ ok: boolean, items: array, total_count?: number, error?: string }}
 */
async function fetchAppCompetitorsForStore(store, opts) {
  const auth = getAuthHeader();
  if (!auth) return { ok: false, items: [], error: "DataForSEO credentials not set" };

  const appId = String(opts.app_id || "").trim();
  if (!appId) return { ok: false, items: [], error: `app_id required for ${store}` };

  const locationCode = opts.location_code ?? 2840;
  const languageCode = opts.language_code ?? "en";
  const limit = Math.min(1000, Math.max(1, Number(opts.limit) || 100));

  const path =
    store === "apple"
      ? "/v3/dataforseo_labs/apple/app_competitors/live"
      : "/v3/dataforseo_labs/google/app_competitors/live";

  const body = [{ app_id: appId, location_code: locationCode, language_code: languageCode, limit }];

  const res = await fetch(`${DATAFORSEO_BASE}${path}`, {
    method: "POST",
    headers: { Authorization: auth, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    return { ok: false, items: [], error: data.status_message || `HTTP ${res.status}` };
  }
  if (data.status_code !== 20000) {
    return { ok: false, items: [], error: data.status_message || "Unknown API error" };
  }

  const task = data.tasks?.[0];
  const result = task?.result?.[0];
  const items = result?.items ?? [];
  const totalCount = result?.total_count;

  const normalized = items.map((item) => {
    const metrics = item.competitor_metrics?.google_play_search_organic ?? item.competitor_metrics?.app_store_search_organic ?? {};
    return {
      app_id: item.app_id,
      intersections: item.intersections ?? 0,
      avg_position: item.avg_position ?? null,
      sum_position: item.sum_position ?? null,
      search_volume: metrics.search_volume ?? null,
      pos_1: metrics.pos_1 ?? null,
      pos_2_3: metrics.pos_2_3 ?? null,
      pos_4_10: metrics.pos_4_10 ?? null,
      pos_11_100: metrics.pos_11_100 ?? null,
      count: metrics.count ?? null,
    };
  });

  return { ok: true, items: normalized, total_count: totalCount };
}

/**
 * Fetch app competitors for both Apple and Google Play.
 * @param {{ appIdApple?: string, packageNameAndroid?: string, locationCode?: number, languageCode?: string, limit?: number }} opts
 * @returns {{ ok: boolean, apple: { items, total_count }, google: { items, total_count }, error?: string }}
 */
export async function fetchAppCompetitors(opts = {}) {
  const appIdApple = opts.appIdApple ?? process.env.APPSTORE_APP_ID?.trim();
  const packageNameAndroid = opts.packageNameAndroid ?? process.env.ANDROID_PACKAGE_NAME?.trim();
  const locationCode = opts.locationCode ?? 2840;
  const languageCode = opts.languageCode ?? "en";
  const limit = opts.limit ?? 100;

  const apple =
    appIdApple
      ? await fetchAppCompetitorsForStore("apple", {
          app_id: appIdApple,
          location_code: locationCode,
          language_code: languageCode,
          limit,
        })
      : { ok: true, items: [], total_count: 0 };
  const google =
    packageNameAndroid
      ? await fetchAppCompetitorsForStore("google", {
          app_id: packageNameAndroid,
          location_code: locationCode,
          language_code: languageCode,
          limit,
        })
      : { ok: true, items: [], total_count: 0 };

  const error = !apple.ok ? apple.error : !google.ok ? google.error : null;
  return {
    ok: !error,
    apple: { items: apple.items ?? [], total_count: apple.total_count },
    google: { items: google.items ?? [], total_count: google.total_count },
    ...(error && { error }),
  };
}
