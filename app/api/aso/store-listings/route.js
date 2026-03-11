import { NextResponse } from "next/server";
import { fetchGooglePlayListings } from "@/lib/google-play-listings";
import { fetchAppStoreListings } from "@/lib/appstore-connect-listings";
import { getApp } from "@/lib/aso-firestore";

/**
 * GET /api/aso/store-listings
 * Query: appId= (optional) — use registered app credentials instead of env.
 * Returns current store listing data for Google Play and App Store.
 */
export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const appId = searchParams.get("appId");
  let androidPkg = process.env.ANDROID_PACKAGE_NAME?.trim();
  let iosAppId = process.env.APPSTORE_APP_ID?.trim();
  let iosBundleId = process.env.APPSTORE_BUNDLE_ID?.trim();
  let app = null;
  if (appId) {
    app = await getApp(appId);
    if (app) {
      if (app.android_package) androidPkg = app.android_package;
      if (app.appstore_app_id) iosAppId = app.appstore_app_id;
      if (app.appstore_bundle_id) iosBundleId = app.appstore_bundle_id;
    }
  }

  const googleOpts = app?.google_service_account_json ? { credentialsJson: app.google_service_account_json, android_package: app.android_package } : {};
  const ascCredentials = app?.appstore_connect_issuer_id && app?.appstore_connect_key_id && app?.appstore_connect_private_key
    ? { issuerId: app.appstore_connect_issuer_id, keyId: app.appstore_connect_key_id, privateKey: app.appstore_connect_private_key }
    : undefined;

  const [googlePlayRes, appStoreRes] = await Promise.all([
    androidPkg ? fetchGooglePlayListings(androidPkg, googleOpts) : Promise.resolve({ ok: false, error: "Android package not set (configure in app settings)" }),
    iosAppId || iosBundleId ? fetchAppStoreListings(iosAppId, iosBundleId, ascCredentials) : Promise.resolve({ ok: false, error: "App Store app ID or bundle ID not set (configure in app settings)" }),
  ]);

  return NextResponse.json({
    googlePlay: googlePlayRes.ok ? { ok: true, data: googlePlayRes.data } : { ok: false, error: googlePlayRes.error },
    appStore: appStoreRes.ok ? { ok: true, data: appStoreRes.data } : { ok: false, error: appStoreRes.error },
  });
}
