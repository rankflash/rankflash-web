import { NextResponse } from "next/server";
import { fetchAppCompetitors } from "@/lib/dataforseo-labs";
import { saveAsoSnapshot } from "@/lib/aso-firestore";
import { getApp } from "@/lib/aso-firestore";

/**
 * POST /api/aso/competitors
 * Body (optional): { app_id?, app_id_apple?, android_package?, location_code?, language_code?, limit? }
 * If app_id is set, uses that registered app's store IDs; else uses body or env.
 */
export async function POST(request) {
  try {
    let body = {};
    try {
      body = await request.json();
    } catch (_) {}

    let appIdApple = body.app_id_apple ?? process.env.APPSTORE_APP_ID?.trim();
    let packageNameAndroid = body.android_package ?? process.env.ANDROID_PACKAGE_NAME?.trim();
    if (body.app_id) {
      const app = await getApp(body.app_id);
      if (app) {
        if (app.appstore_app_id) appIdApple = app.appstore_app_id;
        if (app.android_package) packageNameAndroid = app.android_package;
      }
    }

    if (!appIdApple && !packageNameAndroid) {
      return NextResponse.json(
        { error: "Missing app ids. Set APPSTORE_APP_ID and/or ANDROID_PACKAGE_NAME in env or send app_id_apple / android_package in body." },
        { status: 400 }
      );
    }

    const result = await fetchAppCompetitors({
      appIdApple: appIdApple || undefined,
      packageNameAndroid: packageNameAndroid || undefined,
      locationCode: body.location_code ?? 2840,
      languageCode: body.language_code ?? "en",
      limit: body.limit ?? 100,
    });

    if (!result.ok) {
      return NextResponse.json(
        { error: result.error || "Failed to fetch competitors" },
        { status: 502 }
      );
    }

    const runAt = new Date().toISOString();
    const payload = {
      apple: { items: result.apple.items, total_count: result.apple.total_count },
      google: { items: result.google.items, total_count: result.google.total_count },
      run_at: runAt,
    };

    await saveAsoSnapshot("competitor_research", payload);

    return NextResponse.json({
      apple: payload.apple,
      google: payload.google,
      run_at: runAt,
    });
  } catch (err) {
    console.error("[api/aso/competitors]", err);
    return NextResponse.json(
      { error: err.message || "Failed to fetch competitors" },
      { status: 500 }
    );
  }
}
