import { NextResponse } from "next/server";
import { runMetadataDraftsPipeline } from "@/lib/aso-metadata-drafts";
import { getApp } from "@/lib/aso-firestore";

/**
 * POST /api/aso/metadata-drafts
 * Body (optional): { app_id } — use registered app credentials when provided.
 * Uses latest opportunity_mapping + current store listing, generates drafts, saves to Firestore.
 */
export async function POST(request) {
  try {
    let opts = {};
    try {
      const body = await request.json().catch(() => ({}));
      if (body.app_id) {
        const app = await getApp(body.app_id);
        if (app) {
          opts = {
            android_package: app.android_package,
            appstore_app_id: app.appstore_app_id,
            appstore_bundle_id: app.appstore_bundle_id,
            google_service_account_json: app.google_service_account_json,
            appstore_connect_issuer_id: app.appstore_connect_issuer_id,
            appstore_connect_key_id: app.appstore_connect_key_id,
            appstore_connect_private_key: app.appstore_connect_private_key,
          };
        }
      }
    } catch (_) {}
    const result = await runMetadataDraftsPipeline(opts);
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }
    return NextResponse.json(result);
  } catch (err) {
    console.error("[api/aso/metadata-drafts]", err);
    return NextResponse.json(
      { error: err.message || "Failed to generate metadata drafts" },
      { status: 500 }
    );
  }
}
