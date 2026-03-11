"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Smartphone, Loader2, Plus, ChevronRight, Settings2, Check } from "lucide-react";
import { SignOutLink } from "./sign-out";

const INPUT_CLASS =
  "w-full px-3 py-2 rounded-lg bg-black/30 border border-white/10 text-white placeholder-white/30 focus:border-accent/50 focus:ring-1 focus:ring-accent/30 outline-none";
const LABEL_CLASS = "block text-sm font-medium text-white/70 mb-1";

export default function DashboardPage() {
  const router = useRouter();
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editingAppId, setEditingAppId] = useState(null);
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState(null);

  // Form state (shared for add + edit)
  const [name, setName] = useState("");
  const [android_package, setAndroidPackage] = useState("");
  const [appstore_app_id, setAppstoreAppId] = useState("");
  const [appstore_bundle_id, setAppstoreBundleId] = useState("");
  const [google_service_account_json, setGoogleServiceAccountJson] = useState("");
  const [ga4_property_id, setGa4PropertyId] = useState("");
  const [gsc_site_url, setGscSiteUrl] = useState("");
  const [appstore_connect_issuer_id, setAppstoreConnectIssuerId] = useState("");
  const [appstore_connect_key_id, setAppstoreConnectKeyId] = useState("");
  const [appstore_connect_private_key, setAppstoreConnectPrivateKey] = useState("");

  const resetForm = () => {
    setName("");
    setAndroidPackage("");
    setAppstoreAppId("");
    setAppstoreBundleId("");
    setGoogleServiceAccountJson("");
    setGa4PropertyId("");
    setGscSiteUrl("");
    setAppstoreConnectIssuerId("");
    setAppstoreConnectKeyId("");
    setAppstoreConnectPrivateKey("");
    setEditingAppId(null);
    setFormError(null);
  };

  useEffect(() => {
    fetch("/api/aso/apps")
      .then((r) => r.json())
      .then((d) => {
        if (d.error) setError(d.error);
        else setApps(Array.isArray(d.apps) ? d.apps : []);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!editingAppId) return;
    setFormLoading(true);
    fetch(`/api/aso/apps/${encodeURIComponent(editingAppId)}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.error) {
          setFormError(d.error);
          return;
        }
        setName(d.name ?? "");
        setAndroidPackage(d.android_package ?? "");
        setAppstoreAppId(d.appstore_app_id ?? "");
        setAppstoreBundleId(d.appstore_bundle_id ?? "");
        setGoogleServiceAccountJson(d.google_service_account_json ?? "");
        setGa4PropertyId(d.ga4_property_id ?? "");
        setGscSiteUrl(d.gsc_site_url ?? "");
        setAppstoreConnectIssuerId(d.appstore_connect_issuer_id ?? "");
        setAppstoreConnectKeyId(d.appstore_connect_key_id ?? "");
        setAppstoreConnectPrivateKey(d.appstore_connect_private_key ?? "");
      })
      .catch((e) => setFormError(e.message))
      .finally(() => setFormLoading(false));
  }, [editingAppId]);

  const buildPayload = () => ({
    name: name.trim(),
    android_package: android_package.trim() || undefined,
    appstore_app_id: appstore_app_id.trim() || undefined,
    appstore_bundle_id: appstore_bundle_id.trim() || undefined,
    google_service_account_json: google_service_account_json.trim() || undefined,
    ga4_property_id: ga4_property_id.trim() || undefined,
    gsc_site_url: gsc_site_url.trim() || undefined,
    appstore_connect_issuer_id: appstore_connect_issuer_id.trim() || undefined,
    appstore_connect_key_id: appstore_connect_key_id.trim() || undefined,
    appstore_connect_private_key: appstore_connect_private_key.trim() || undefined,
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    setFormError(null);
    const payload = buildPayload();
    if (!payload.name) {
      setFormError("App name is required");
      return;
    }
    setFormLoading(true);
    if (editingAppId) {
      fetch(`/api/aso/apps/${encodeURIComponent(editingAppId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
        .then((r) => r.json())
        .then((d) => {
          if (d.error) {
            setFormError(d.error);
            return;
          }
          setApps((prev) => prev.map((a) => (a.id === editingAppId ? d : a)));
          setShowForm(false);
          resetForm();
        })
        .catch((e) => setFormError(e.message))
        .finally(() => setFormLoading(false));
    } else {
      fetch("/api/aso/apps", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
        .then((r) => r.json())
        .then((d) => {
          if (d.error) {
            setFormError(d.error);
            return;
          }
          setApps((prev) => [d, ...prev]);
          setShowForm(false);
          resetForm();
        })
        .catch((e) => setFormError(e.message))
        .finally(() => setFormLoading(false));
    }
  };

  const openAddForm = () => {
    resetForm();
    setShowForm(true);
  };

  const openEditForm = (appId) => {
    setEditingAppId(appId);
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    resetForm();
  };

  const handleConductASO = (appId) => {
    router.push(`/dashboard/aso?appId=${encodeURIComponent(appId)}`);
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between gap-4 mb-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-white/60 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Home
        </Link>
        <SignOutLink />
      </div>

      <div className="flex items-center gap-3 mb-8">
        <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center">
          <Smartphone className="w-6 h-6 text-white/70" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white">Dashboard</h1>
          <p className="text-white/50 text-sm">
            Select an app to open the ASO Command Center. Configure store and integration credentials per app.
          </p>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center gap-2 text-white/60 py-8">
          <Loader2 className="w-5 h-5 animate-spin" />
          Loading apps…
        </div>
      ) : error ? (
        <div className="p-4 rounded-xl bg-white/5 border border-white/10 text-amber-400/90">
          {error}
        </div>
      ) : apps.length === 0 && !showForm ? (
        <div className="p-6 rounded-xl bg-white/5 border border-white/10 text-center">
          <p className="text-white/70 mb-4">No apps yet. Add your first app and configure credentials to start ASO.</p>
          <button
            type="button"
            onClick={openAddForm}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-accent text-white font-medium hover:opacity-90"
          >
            <Plus className="w-4 h-4" />
            Add app
          </button>
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between gap-4 mb-4">
            <h2 className="text-sm font-semibold text-white/80">Your apps</h2>
            <button
              type="button"
              onClick={openAddForm}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 text-white/80 text-sm font-medium hover:bg-white/15"
            >
              <Plus className="w-4 h-4" />
              Add app
            </button>
          </div>

          <ul className="space-y-2">
            {apps.map((app) => (
              <li
                key={app.id}
                className="flex items-center justify-between gap-4 p-4 rounded-xl bg-white/5 border border-white/10 hover:bg-white/[0.07] transition-colors"
              >
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-white truncate">{app.name}</p>
                  <p className="text-white/50 text-xs mt-0.5 truncate">
                    {[app.android_package, app.appstore_app_id].filter(Boolean).join(" · ") || "No store IDs set"}
                  </p>
                  {app.config_status && (
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {app.config_status.google_play && (
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-xs bg-emerald-500/20 text-emerald-400">
                          <Check className="w-3 h-3" /> Google Play
                        </span>
                      )}
                      {app.config_status.app_store_connect && (
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-xs bg-emerald-500/20 text-emerald-400">
                          <Check className="w-3 h-3" /> App Store
                        </span>
                      )}
                      {app.config_status.ga4 && (
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-xs bg-white/10 text-white/70">
                          GA4
                        </span>
                      )}
                      {app.config_status.gsc && (
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-xs bg-white/10 text-white/70">
                          GSC
                        </span>
                      )}
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => openEditForm(app.id)}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/10 text-white/80 text-sm font-medium hover:bg-white/15"
                    title="Configure credentials"
                  >
                    <Settings2 className="w-4 h-4" />
                    Configure
                  </button>
                  <button
                    type="button"
                    onClick={() => handleConductASO(app.id)}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-accent text-white text-sm font-medium hover:opacity-90"
                  >
                    Conduct ASO
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}

      {showForm && (
        <form onSubmit={handleSubmit} className="mt-8 p-6 rounded-xl bg-white/5 border border-white/10 space-y-6">
          <h3 className="text-lg font-semibold text-white">
            {editingAppId ? "Configure app" : "Add app"}
          </h3>
          <p className="text-white/50 text-sm">
            Configure store IDs and credentials for this app. Only name is required; add credentials when you want to use Google Play, App Store Connect, GA4, or GSC.
          </p>

          <section className="space-y-4">
            <h4 className="text-sm font-medium text-white/80">Basic</h4>
            <div>
              <label className={LABEL_CLASS}>App name *</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. My App"
                required
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label className={LABEL_CLASS}>Google Play package name</label>
              <input
                type="text"
                value={android_package}
                onChange={(e) => setAndroidPackage(e.target.value)}
                placeholder="e.g. com.example.app"
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label className={LABEL_CLASS}>App Store app ID (numeric)</label>
              <input
                type="text"
                value={appstore_app_id}
                onChange={(e) => setAppstoreAppId(e.target.value)}
                placeholder="e.g. 1234567890"
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label className={LABEL_CLASS}>App Store bundle ID</label>
              <input
                type="text"
                value={appstore_bundle_id}
                onChange={(e) => setAppstoreBundleId(e.target.value)}
                placeholder="e.g. com.example.app"
                className={INPUT_CLASS}
              />
            </div>
          </section>

          <section className="space-y-4">
            <h4 className="text-sm font-medium text-white/80">Google Play &amp; Analytics</h4>
            <div>
              <label className={LABEL_CLASS}>Google service account JSON</label>
              <textarea
                value={google_service_account_json}
                onChange={(e) => setGoogleServiceAccountJson(e.target.value)}
                placeholder='Paste full JSON key (or set GOOGLE_SERVICE_ACCOUNT_JSON in env for all apps)'
                rows={3}
                className={INPUT_CLASS + " font-mono text-sm"}
              />
            </div>
            <div>
              <label className={LABEL_CLASS}>GA4 property ID</label>
              <input
                type="text"
                value={ga4_property_id}
                onChange={(e) => setGa4PropertyId(e.target.value)}
                placeholder="e.g. 123456789"
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label className={LABEL_CLASS}>GSC site URL</label>
              <input
                type="text"
                value={gsc_site_url}
                onChange={(e) => setGscSiteUrl(e.target.value)}
                placeholder="e.g. https://example.com/"
                className={INPUT_CLASS}
              />
            </div>
          </section>

          <section className="space-y-4">
            <h4 className="text-sm font-medium text-white/80">App Store Connect</h4>
            <div>
              <label className={LABEL_CLASS}>Issuer ID</label>
              <input
                type="text"
                value={appstore_connect_issuer_id}
                onChange={(e) => setAppstoreConnectIssuerId(e.target.value)}
                placeholder="From App Store Connect → Users and Access → Integrations"
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label className={LABEL_CLASS}>Key ID</label>
              <input
                type="text"
                value={appstore_connect_key_id}
                onChange={(e) => setAppstoreConnectKeyId(e.target.value)}
                placeholder="API key Key ID"
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label className={LABEL_CLASS}>Private key (.p8 contents)</label>
              <textarea
                value={appstore_connect_private_key}
                onChange={(e) => setAppstoreConnectPrivateKey(e.target.value)}
                placeholder="Paste full .p8 key including -----BEGIN/END PRIVATE KEY-----"
                rows={4}
                className={INPUT_CLASS + " font-mono text-sm"}
              />
            </div>
          </section>

          {formError && <p className="text-amber-400/90 text-sm">{formError}</p>}
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={formLoading || !name.trim()}
              className="px-4 py-2 rounded-lg bg-accent text-white font-medium hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {formLoading ? "Saving…" : editingAppId ? "Save" : "Add app"}
            </button>
            <button type="button" onClick={closeForm} className="px-4 py-2 rounded-lg bg-white/10 text-white/80 font-medium hover:bg-white/15">
              Cancel
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
