import { NextResponse } from "next/server";
import { getApp, updateApp } from "@/lib/aso-firestore";

const APP_CONFIG_BODY_KEYS = [
  "name",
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
 * GET /api/aso/apps/[id]
 * Returns one app by id (full config for edit form).
 */
export async function GET(request, { params }) {
  try {
    const id = params?.id;
    if (!id) return NextResponse.json({ error: "App id required" }, { status: 400 });
    const app = await getApp(id);
    if (!app) return NextResponse.json({ error: "App not found" }, { status: 404 });
    return NextResponse.json(app);
  } catch (err) {
    console.error("[api/aso/apps/[id] GET]", err);
    return NextResponse.json({ error: err.message || "Failed to get app" }, { status: 500 });
  }
}

/**
 * PATCH /api/aso/apps/[id]
 * Body: { name?, ...config } — updates app with provided fields.
 */
export async function PATCH(request, { params }) {
  try {
    const id = params?.id;
    if (!id) return NextResponse.json({ error: "App id required" }, { status: 400 });
    const body = await request.json().catch(() => ({}));
    const updates = {};
    APP_CONFIG_BODY_KEYS.forEach((k) => {
      if (body[k] !== undefined) updates[k] = body[k];
    });
    if (Object.keys(updates).length === 0) {
      return NextResponse.json({ error: "No fields to update" }, { status: 400 });
    }
    await updateApp(id, updates);
    const app = await getApp(id);
    return NextResponse.json(app);
  } catch (err) {
    console.error("[api/aso/apps/[id] PATCH]", err);
    return NextResponse.json({ error: err.message || "Failed to update app" }, { status: 500 });
  }
}
