import { runAsoPipeline } from "@/lib/aso-pipeline-runner";
import { getApp } from "@/lib/aso-firestore";

/**
 * POST /api/aso/pipeline/stream
 * Body may include app_id; credentials are resolved from registered app when provided.
 * Streams NDJSON: { type: "progress", step, status, message } or { type: "result", data } or { type: "error", error }.
 */
export async function POST(request) {
  let body = await request.json().catch(() => ({}));
  if (body.app_id) {
    const app = await getApp(body.app_id);
    if (app) {
      body = { ...body };
      if (app.android_package) body.android_package_name = app.android_package;
      if (app.appstore_app_id) body.app_id_ios = app.appstore_app_id;
      if (app.appstore_bundle_id) body.bundle_id_ios = app.appstore_bundle_id;
      if (app.google_service_account_json) body.google_service_account_json = app.google_service_account_json;
      if (app.appstore_connect_issuer_id) body.appstore_connect_issuer_id = app.appstore_connect_issuer_id;
      if (app.appstore_connect_key_id) body.appstore_connect_key_id = app.appstore_connect_key_id;
      if (app.appstore_connect_private_key) body.appstore_connect_private_key = app.appstore_connect_private_key;
    }
  }
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      const onProgress = (step, status, message) => {
        controller.enqueue(
          encoder.encode(JSON.stringify({ type: "progress", step, status, message }) + "\n")
        );
      };
      try {
        const data = await runAsoPipeline(body, onProgress);
        controller.enqueue(encoder.encode(JSON.stringify({ type: "result", data }) + "\n"));
      } catch (err) {
        console.error("[api/aso/pipeline/stream]", err);
        controller.enqueue(
          encoder.encode(JSON.stringify({ type: "error", error: err.message || "Pipeline failed" }) + "\n")
        );
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "application/x-ndjson",
      "Cache-Control": "no-store",
    },
  });
}
