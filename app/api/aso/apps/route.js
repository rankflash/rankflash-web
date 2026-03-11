import { NextResponse } from "next/server";
import { listApps, createApp } from "@/lib/aso-firestore";

/**
 * GET /api/aso/apps
 * Returns list of registered apps (newest first).
 */
export async function GET() {
  try {
    const apps = await listApps();
    return NextResponse.json({ apps });
  } catch (err) {
    console.error("[api/aso/apps GET]", err);
    return NextResponse.json({ error: err.message || "Failed to list apps" }, { status: 500 });
  }
}

const APP_CONFIG_BODY_KEYS = [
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
 * POST /api/aso/apps
 * Body: { name, ...config } — name required; config optional (store IDs, Google/ASC credentials, GA4, GSC).
 */
export async function POST(request) {
  try {
    const body = await request.json().catch(() => ({}));
    const name = body.name?.trim();
    if (!name) {
      return NextResponse.json({ error: "name is required" }, { status: 400 });
    }
    const opts = { name };
    APP_CONFIG_BODY_KEYS.forEach((k) => {
      if (body[k] !== undefined) opts[k] = body[k];
    });
    const id = await createApp(opts);
    if (!id) return NextResponse.json({ error: "Failed to create app" }, { status: 500 });
    const { getApp } = await import("@/lib/aso-firestore");
    const app = await getApp(id.id);
    return NextResponse.json(app);
  } catch (err) {
    console.error("[api/aso/apps POST]", err);
    return NextResponse.json({ error: err.message || "Failed to create app" }, { status: 500 });
  }
}
