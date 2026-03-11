import { NextResponse } from "next/server";
import { fetchAppStoreListings } from "@/lib/appstore-connect-listings";
import { fetchGooglePlayListings } from "@/lib/google-play-listings";
import { getApp } from "@/lib/aso-firestore";

/**
 * GET /api/aso/integrations
 * Query: appId= (optional) — use registered app credentials instead of env.
 * Returns status of ASO integrations.
 */
export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const appId = searchParams.get("appId");
  let app = null;
  if (appId) app = await getApp(appId);

  let iosAppId = app?.appstore_app_id?.trim() || process.env.APPSTORE_APP_ID?.trim();
  let iosBundleId = app?.appstore_bundle_id?.trim() || process.env.APPSTORE_BUNDLE_ID?.trim();
  let androidPackage = app?.android_package?.trim() || process.env.ANDROID_PACKAGE_NAME?.trim();

  const result = {
    appStoreConnect: false,
    appStoreConnectError: null,
    googlePlay: false,
    googlePlayError: null,
    perplexity: !!process.env.PERPLEXITY_API_KEY?.trim(),
    dataforseo: !!(process.env.DATAFORSEO_LOGIN?.trim() && process.env.DATAFORSEO_PASSWORD?.trim()),
    anthropic: !!process.env.ANTHROPIC_API_KEY?.trim(),
  };

  const issuerId = app?.appstore_connect_issuer_id?.trim() || process.env.APPSTORE_CONNECT_ISSUER_ID?.trim();
  const keyId = app?.appstore_connect_key_id?.trim() || process.env.APPSTORE_CONNECT_KEY_ID?.trim();
  const privateKeyRaw = app?.appstore_connect_private_key?.trim() || process.env.APPSTORE_CONNECT_PRIVATE_KEY?.trim();
  const hasAppStoreEnv = !!(issuerId && keyId && privateKeyRaw);
  console.log("[api/aso/integrations] App Store Connect env:", {
    hasIssuerId: !!issuerId,
    issuerIdLength: (issuerId || "").length,
    hasKeyId: !!keyId,
    keyIdPreview: keyId ? `${keyId.slice(0, 4)}…` : "(empty)",
    hasPrivateKey: !!privateKeyRaw,
    privateKeyLength: (privateKeyRaw || "").length,
    privateKeyStartsWithBEGIN: (privateKeyRaw || "").includes("BEGIN PRIVATE KEY"),
    hasAppId: !!iosAppId,
    hasBundleId: !!iosBundleId,
    hasAppStoreEnv,
  });

  const ascCredentials = (issuerId && keyId && privateKeyRaw) ? { issuerId, keyId, privateKey: privateKeyRaw } : undefined;
  if (hasAppStoreEnv) {
    try {
      const res = await fetchAppStoreListings(iosAppId, iosBundleId, ascCredentials);
      result.appStoreConnect = res.ok;
      if (!res.ok) result.appStoreConnectError = res.error || "Request failed";
      console.log("[api/aso/integrations] App Store Connect check:", { ok: res.ok, error: result.appStoreConnectError });
    } catch (e) {
      result.appStoreConnectError = e.message || "App Store Connect check failed";
      console.error("[api/aso/integrations] App Store Connect exception:", e.message, e.stack);
    }
  } else {
    result.appStoreConnectError = appId ? "Configure App Store Connect (issuer ID, key ID, private key) in app settings" : "Set APPSTORE_CONNECT_ISSUER_ID, KEY_ID, PRIVATE_KEY (and app's App Store ID or bundle ID)";
    console.log("[api/aso/integrations] App Store Connect skipped: env/app config not set");
  }

  const hasGoogleJson = !!app?.google_service_account_json?.trim() || !!process.env.GOOGLE_SERVICE_ACCOUNT_JSON?.trim();
  const hasGoogleCredsPath = !app && !!process.env.GOOGLE_APPLICATION_CREDENTIALS?.trim();
  const hasAndroidPackage = !!androidPackage;
  const hasGooglePlayEnv = (hasGoogleJson || hasGoogleCredsPath) && hasAndroidPackage;
  console.log("[api/aso/integrations] Google Play env:", {
    hasGoogleJson,
    hasGoogleCredsPath,
    hasAndroidPackage,
    androidPackagePreview: androidPackage?.slice(0, 20) || "(empty)",
    hasGooglePlayEnv,
  });

  if (hasGooglePlayEnv) {
    try {
      const googleOpts = app?.google_service_account_json ? { credentialsJson: app.google_service_account_json } : {};
      const res = await fetchGooglePlayListings(androidPackage, googleOpts);
      result.googlePlay = res.ok;
      if (!res.ok) result.googlePlayError = res.error || "Request failed";
      console.log("[api/aso/integrations] Google Play check:", { ok: res.ok, error: result.googlePlayError });
    } catch (e) {
      result.googlePlayError = e.message || "Google Play check failed";
      console.error("[api/aso/integrations] Google Play exception:", e.message, e.stack);
    }
  } else {
    if (!hasGoogleJson && !hasGoogleCredsPath) {
      result.googlePlayError = appId ? "Configure Google service account JSON in app settings" : "Set GOOGLE_SERVICE_ACCOUNT_JSON (or GOOGLE_APPLICATION_CREDENTIALS)";
    } else if (!hasAndroidPackage) {
      result.googlePlayError = appId ? "Configure Android package name in app settings" : "Set ANDROID_PACKAGE_NAME";
    } else {
      result.googlePlayError = "Google Play credentials or package name missing";
    }
    console.log("[api/aso/integrations] Google Play skipped:", result.googlePlayError);
  }

  console.log("[api/aso/integrations] result:", JSON.stringify({ ...result, appStoreConnectError: result.appStoreConnectError, googlePlayError: result.googlePlayError }));
  return NextResponse.json(result);
}
