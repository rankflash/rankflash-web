/**
 * Server-only Firestore persistence for ASO Command Center.
 * Pipeline runs, keyword shortlists, and opportunity mapping.
 */
import { Timestamp } from "firebase-admin/firestore";
import { getAdminFirestore } from "@/utils/firebase-admin";

const COLLECTION = "aso_snapshots";

function getDb() {
  return getAdminFirestore();
}

/**
 * Save an ASO snapshot.
 * @param {"aso_pipeline_run" | "keyword_shortlist" | "opportunity_mapping" | "metadata_drafts" | "competitor_research"} type
 * @param {Object} payload
 * @param {string} [createdBy]
 * @returns {Promise<{ id: string } | null>}
 */
export async function saveAsoSnapshot(type, payload, createdBy = null) {
  const db = getDb();
  if (!db) return null;

  const ref = db.collection(COLLECTION).doc();
  const base = {
    type,
    created_at: Timestamp.now(),
    ...(createdBy && { created_by: createdBy }),
  };
  await ref.set({ ...base, ...payload });
  return { id: ref.id };
}

/**
 * Get latest ASO snapshot(s) by type.
 * @param {string} [type]
 * @param {number} [limit=1]
 * @returns {Promise<Array<{ id, type, created_at, ... }>>}
 */
export async function getLatestAsoSnapshots(type = null, limit = 1) {
  const db = getDb();
  if (!db) return [];

  const scanLimit = limit > 1 ? Math.min(300, limit * 6) : 50;
  const snap = await db.collection(COLLECTION).orderBy("created_at", "desc").limit(scanLimit).get();
  const byType = { aso_pipeline_run: [], keyword_shortlist: [], opportunity_mapping: [], metadata_drafts: [], competitor_research: [] };
  snap.docs.forEach((d) => {
    const x = d.data();
    const created_at = x.created_at?.toMillis?.() ?? null;
    const { created_at: _ts, ...rest } = x;
    const item = { id: d.id, type: x.type, created_at, ...rest };
    if (byType[x.type] && byType[x.type].length < limit) byType[x.type].push(item);
  });
  if (type) return byType[type] || [];
  return [
    ...(byType.aso_pipeline_run[0] ? [byType.aso_pipeline_run[0]] : []),
    ...(byType.keyword_shortlist[0] ? [byType.keyword_shortlist[0]] : []),
    ...(byType.opportunity_mapping[0] ? [byType.opportunity_mapping[0]] : []),
    ...(byType.metadata_drafts[0] ? [byType.metadata_drafts[0]] : []),
    ...(byType.competitor_research[0] ? [byType.competitor_research[0]] : []),
  ];
}

// --- ASO cycles (Plan/Do/Check/Act scope) ---

const CYCLES_COLLECTION = "aso_cycles";

/**
 * List cycles (newest first). Optional status filter.
 * @param {{ status?: "draft" | "active" | "closed" }} opts
 * @returns {Promise<Array<{ id, label, planned_start, planned_end, closed_at, status, created_at }>>}
 */
export async function listCycles(opts = {}) {
  const db = getDb();
  if (!db) return [];

  let q = db.collection(CYCLES_COLLECTION).orderBy("created_at", "desc").limit(50);
  if (opts.status) q = q.where("status", "==", opts.status);

  const snap = await q.get();
  return snap.docs.map((d) => {
    const x = d.data();
    const created_at = x.created_at?.toMillis?.() ?? null;
    const closed_at = x.closed_at?.toMillis?.() ?? (typeof x.closed_at === "string" ? x.closed_at : null);
    return {
      id: d.id,
      label: x.label ?? "",
      planned_start: x.planned_start ?? null,
      planned_end: x.planned_end ?? null,
      closed_at,
      status: x.status ?? "draft",
      created_at,
    };
  });
}

/**
 * Get one cycle by id.
 */
export async function getCycle(cycleId) {
  const db = getDb();
  if (!db || !cycleId) return null;
  const doc = await db.collection(CYCLES_COLLECTION).doc(cycleId).get();
  if (!doc.exists) return null;
  const x = doc.data();
  return {
    id: doc.id,
    label: x.label ?? "",
    planned_start: x.planned_start ?? null,
    planned_end: x.planned_end ?? null,
    closed_at: x.closed_at?.toMillis?.() ?? (typeof x.closed_at === "string" ? x.closed_at : null),
    status: x.status ?? "draft",
    created_at: x.created_at?.toMillis?.() ?? null,
  };
}

/**
 * Create a new cycle.
 * @param {{ label: string, planned_start?: string, planned_end?: string, status?: string }}
 * @returns {Promise<{ id: string } | null>}
 */
export async function createCycle({ label, planned_start, planned_end, status = "active" }) {
  const db = getDb();
  if (!db) return null;
  const ref = db.collection(CYCLES_COLLECTION).doc();
  await ref.set({
    label: String(label || "New cycle").trim(),
    planned_start: planned_start || null,
    planned_end: planned_end || null,
    closed_at: null,
    status: status === "draft" || status === "closed" ? status : "active",
    created_at: Timestamp.now(),
  });
  return { id: ref.id };
}

/**
 * Update cycle (e.g. close, rename).
 */
export async function updateCycle(cycleId, updates) {
  const db = getDb();
  if (!db || !cycleId) return null;
  const ref = db.collection(CYCLES_COLLECTION).doc(cycleId);
  const allowed = ["label", "planned_start", "planned_end", "status"];
  if (updates.closed_at !== undefined) allowed.push("closed_at");
  const payload = {};
  allowed.forEach((k) => {
    if (updates[k] !== undefined) payload[k] = updates[k];
  });
  if (Object.keys(payload).length === 0) return { id: cycleId };
  await ref.update(payload);
  return { id: cycleId };
}

// --- ASO apps (app registry for app selection) ---

const APPS_COLLECTION = "aso_apps";

const APP_CONFIG_KEYS = [
  "android_package",
  "appstore_app_id",
  "appstore_bundle_id",
  "google_service_account_json",
  "ga4_property_id",
  "gsc_site_url",
  "appstore_connect_issuer_id",
  "appstore_connect_key_id",
  "appstore_connect_private_key",
];

/**
 * List all registered apps (newest first). Excludes raw secrets for list view.
 * @returns {Promise<Array<{ id, name, ...config, created_at, config_status }>>}
 */
export async function listApps() {
  const db = getDb();
  if (!db) return [];
  const snap = await db.collection(APPS_COLLECTION).orderBy("created_at", "desc").limit(100).get();
  return snap.docs.map((d) => {
    const x = d.data();
    const created_at = x.created_at?.toMillis?.() ?? null;
    const hasGoogle = !!(x.google_service_account_json?.trim());
    const hasAppStore = !!(
      (x.appstore_connect_issuer_id?.trim() &&
        x.appstore_connect_key_id?.trim() &&
        x.appstore_connect_private_key?.trim())
    );
    return {
      id: d.id,
      name: x.name ?? "",
      android_package: x.android_package ?? null,
      appstore_app_id: x.appstore_app_id ?? null,
      appstore_bundle_id: x.appstore_bundle_id ?? null,
      ga4_property_id: x.ga4_property_id ?? null,
      gsc_site_url: x.gsc_site_url ?? null,
      created_at,
      config_status: {
        google_play: hasGoogle && !!x.android_package?.trim(),
        app_store_connect: hasAppStore && (!!x.appstore_app_id?.trim() || !!x.appstore_bundle_id?.trim()),
        ga4: !!x.ga4_property_id?.trim(),
        gsc: !!x.gsc_site_url?.trim(),
      },
    };
  });
}

/**
 * Get one app by id (full config for edit form and server-side use).
 */
export async function getApp(appId) {
  const db = getDb();
  if (!db || !appId) return null;
  const doc = await db.collection(APPS_COLLECTION).doc(appId).get();
  if (!doc.exists) return null;
  const x = doc.data();
  const hasGoogle = !!(x.google_service_account_json?.trim());
  const hasAppStore = !!(
    (x.appstore_connect_issuer_id?.trim() &&
      x.appstore_connect_key_id?.trim() &&
      x.appstore_connect_private_key?.trim())
  );
  return {
    id: doc.id,
    name: x.name ?? "",
    android_package: x.android_package ?? null,
    appstore_app_id: x.appstore_app_id ?? null,
    appstore_bundle_id: x.appstore_bundle_id ?? null,
    google_service_account_json: x.google_service_account_json ?? null,
    ga4_property_id: x.ga4_property_id ?? null,
    gsc_site_url: x.gsc_site_url ?? null,
    appstore_connect_issuer_id: x.appstore_connect_issuer_id ?? null,
    appstore_connect_key_id: x.appstore_connect_key_id ?? null,
    appstore_connect_private_key: x.appstore_connect_private_key ?? null,
    created_at: x.created_at?.toMillis?.() ?? null,
    config_status: {
      google_play: hasGoogle && !!x.android_package?.trim(),
      app_store_connect: hasAppStore && (!!x.appstore_app_id?.trim() || !!x.appstore_bundle_id?.trim()),
      ga4: !!x.ga4_property_id?.trim(),
      gsc: !!x.gsc_site_url?.trim(),
    },
  };
}

/**
 * Create a new app with optional per-app config.
 * @param {Object} opts - name required; others optional (store IDs, Google/App Store Connect credentials, GA4, GSC).
 * @returns {Promise<{ id: string } | null>}
 */
export async function createApp(opts = {}) {
  const db = getDb();
  if (!db) return null;
  const ref = db.collection(APPS_COLLECTION).doc();
  const payload = {
    name: String(opts.name || "Unnamed app").trim(),
    created_at: Timestamp.now(),
  };
  APP_CONFIG_KEYS.forEach((k) => {
    const v = opts[k];
    if (v !== undefined && v !== null) {
      payload[k] = typeof v === "string" ? (v.trim() || null) : v;
    }
  });
  await ref.set(payload);
  return { id: ref.id };
}

/**
 * Update an app (any of name + APP_CONFIG_KEYS).
 */
export async function updateApp(appId, updates) {
  const db = getDb();
  if (!db || !appId) return null;
  const ref = db.collection(APPS_COLLECTION).doc(appId);
  const allowed = ["name", ...APP_CONFIG_KEYS];
  const payload = {};
  allowed.forEach((k) => {
    if (updates[k] !== undefined) {
      payload[k] = typeof updates[k] === "string" ? (updates[k].trim() || null) : updates[k];
    }
  });
  if (Object.keys(payload).length === 0) return { id: appId };
  await ref.update(payload);
  return { id: appId };
}
