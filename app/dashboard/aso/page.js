"use client";

import { Suspense, useState, useEffect } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Smartphone,
  Loader2,
  Play,
  Check,
  X,
  ChevronDown,
  ChevronRight,
  LayoutDashboard,
  Target,
  PenLine,
  BarChart3,
  RotateCw,
  Settings,
  Copy,
} from "lucide-react";
import { SignOutLink } from "../sign-out";

const TABS = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "plan", label: "Plan", icon: Target },
  { id: "do", label: "Do", icon: PenLine },
  { id: "check", label: "Check", icon: BarChart3 },
  { id: "act", label: "Act", icon: RotateCw },
  { id: "settings", label: "Settings", icon: Settings },
];

function ASOCommandCenterPageContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const appId = searchParams.get("appId");
  const [selectedApp, setSelectedApp] = useState(null);
  const [appLoading, setAppLoading] = useState(true);

  const [activeTab, setActiveTab] = useState("overview");
  const [keywordsInput, setKeywordsInput] = useState("");
  const [pipelineLoading, setPipelineLoading] = useState(false);
  const [pipelineError, setPipelineError] = useState(null);
  const [pipelineResult, setPipelineResult] = useState(null);
  const [pipelineProgress, setPipelineProgress] = useState([]);
  const [usePerplexitySeeds, setUsePerplexitySeeds] = useState(true);
  const [useDataForSeoSuggestions, setUseDataForSeoSuggestions] = useState(true);
  const [useClaudeFilter, setUseClaudeFilter] = useState(true);
  const [useAppRankings, setUseAppRankings] = useState(false);
  const [integrations, setIntegrations] = useState(null);
  const [storeListings, setStoreListings] = useState(null);
  const [storeListingsLoading, setStoreListingsLoading] = useState(false);
  const [lastRun, setLastRun] = useState(null);
  const [metadataDrafts, setMetadataDrafts] = useState(null);
  const [metadataDraftsLoading, setMetadataDraftsLoading] = useState(false);
  const [metadataDraftsError, setMetadataDraftsError] = useState(null);
  const [pastRuns, setPastRuns] = useState([]);
  const [expandedRunId, setExpandedRunId] = useState(null);
  const [snapshotsLoading, setSnapshotsLoading] = useState(true);
  const [copyFeedback, setCopyFeedback] = useState(null);
  const [competitorResearch, setCompetitorResearch] = useState(null);
  const [competitorsLoading, setCompetitorsLoading] = useState(false);
  const [competitorsError, setCompetitorsError] = useState(null);
  const [cycles, setCycles] = useState([]);
  const [selectedCycleId, setSelectedCycleId] = useState(null);
  const [cyclesLoading, setCyclesLoading] = useState(true);

  useEffect(() => {
    if (!appId) {
      router.replace("/dashboard");
      return;
    }
    setAppLoading(true);
    fetch(`/api/aso/apps/${encodeURIComponent(appId)}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.error) router.replace("/dashboard");
        else setSelectedApp(d);
      })
      .catch(() => router.replace("/dashboard"))
      .finally(() => setAppLoading(false));
  }, [appId, router]);

  useEffect(() => {
    if (!appId) return;
    fetch(`/api/aso/integrations?appId=${encodeURIComponent(appId)}`)
      .then((r) => r.json())
      .then((d) => setIntegrations(d))
      .catch(() => setIntegrations({}));
  }, []);

  useEffect(() => {
    if (!appId) return;
    fetch(`/api/aso/snapshots?list=1&appId=${encodeURIComponent(appId)}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.opportunity_mapping) setLastRun({ opportunityMapping: d.opportunity_mapping, keywordShortlist: d.keyword_shortlist });
        if (d.metadata_drafts) setMetadataDrafts(d.metadata_drafts);
        if (Array.isArray(d.past_runs)) setPastRuns(d.past_runs);
        if (d.competitor_research) setCompetitorResearch(d.competitor_research);
      })
      .catch(() => setPastRuns([]))
      .finally(() => setSnapshotsLoading(false));
  }, []);

  useEffect(() => {
    if (!appId || integrations == null) return;
    if (integrations.googlePlay || integrations.appStoreConnect) {
      setStoreListingsLoading(true);
      fetch(`/api/aso/store-listings?appId=${encodeURIComponent(appId)}`)
        .then((r) => r.json())
        .then((d) => setStoreListings(d))
        .catch(() => setStoreListings({}))
        .finally(() => setStoreListingsLoading(false));
    } else {
      setStoreListings({ googlePlay: { ok: false }, appStore: { ok: false } });
    }
  }, [appId, integrations?.googlePlay, integrations?.appStoreConnect]);

  useEffect(() => {
    fetch("/api/aso/cycles")
      .then((r) => r.json())
      .then((d) => {
        const list = Array.isArray(d.cycles) ? d.cycles : [];
        setCycles(list);
        if (list.length > 0 && !selectedCycleId) {
          const active = list.find((c) => c.status === "active") || list[0];
          setSelectedCycleId(active.id);
        }
      })
      .catch(() => setCycles([]))
      .finally(() => setCyclesLoading(false));
  }, []);

  const refreshStoreListings = () => {
    if (!appId || (!integrations?.googlePlay && !integrations?.appStoreConnect)) return;
    setStoreListingsLoading(true);
    fetch(`/api/aso/store-listings?appId=${encodeURIComponent(appId)}`)
      .then((r) => r.json())
      .then((d) => setStoreListings(d))
      .catch(() => setStoreListings({}))
      .finally(() => setStoreListingsLoading(false));
  };

  const handleGenerateDrafts = () => {
    setMetadataDraftsError(null);
    setMetadataDraftsLoading(true);
    fetch("/api/aso/metadata-drafts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(appId ? { app_id: appId } : {}),
    })
      .then((r) => r.json())
      .then((d) => {
        if (d.error) {
          setMetadataDraftsError(d.error);
          return;
        }
        if (d.drafts) setMetadataDrafts({ ...d.drafts, run_at: new Date().toISOString() });
      })
      .catch((e) => setMetadataDraftsError(e.message || "Failed"))
      .finally(() => setMetadataDraftsLoading(false));
  };

  const handleRunPipeline = async () => {
    setPipelineError(null);
    setPipelineResult(null);
    setPipelineProgress([]);
    setPipelineLoading(true);
    const list = keywordsInput
      .split(/[\n,]+/)
      .map((k) => k.trim())
      .filter(Boolean);
    const payload = {
      keywords: list,
      use_perplexity_seeds: usePerplexitySeeds,
      use_dataforseo_suggestions: useDataForSeoSuggestions,
      use_claude_filter: useClaudeFilter,
      use_app_rankings: useAppRankings,
      ...(appId && { app_id: appId }),
    };

    try {
      const res = await fetch("/api/aso/pipeline/stream", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setPipelineError(data?.error || `Error ${res.status}`);
        setPipelineLoading(false);
        return;
      }
      const reader = res.body?.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      if (!reader) {
        setPipelineError("Stream not supported");
        setPipelineLoading(false);
        return;
      }
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        for (const line of lines) {
          if (!line.trim()) continue;
          try {
            const event = JSON.parse(line);
            if (event.type === "progress") {
              setPipelineProgress((prev) => [
                ...prev,
                { step: event.step, status: event.status, message: event.message },
              ]);
            } else if (event.type === "result" && event.data) {
              setPipelineResult(event.data);
              if (event.data?.analysis?.opportunities != null) {
                setLastRun({
                  opportunityMapping: {
                    opportunities: event.data.analysis.opportunities,
                    opportunityCount: event.data.analysis.opportunityCount,
                    run_at: new Date().toISOString(),
                  },
                  keywordShortlist: null,
                });
                // Refetch snapshots so past runs list includes this run
                fetch(`/api/aso/snapshots?list=1${appId ? `&appId=${encodeURIComponent(appId)}` : ""}`)
                  .then((r) => r.json())
                  .then((d) => {
                    if (Array.isArray(d.past_runs)) setPastRuns(d.past_runs);
                  })
                  .catch(() => {});
              }
            } else if (event.type === "error") {
              setPipelineError(event.error || "Pipeline failed");
            }
          } catch (_) {}
        }
      }
    } catch (err) {
      setPipelineError(err.message || "Pipeline failed");
    } finally {
      setPipelineLoading(false);
    }
  };

  const stepLabel = (step) => {
    if (step === "store_listings") return "Store listing";
    if (step === "dataforseo_suggestions") return "DataForSEO suggestions";
    if (step === "app_rankings") return "App rankings (DataForSEO App Data)";
    if (step === "claude_filter") return "Claude filter";
    if (step === "opportunity_scoring") return "Opportunity scoring";
    return step.replace(/_/g, " ");
  };

  const copyToClipboard = (text, label) => {
    if (!text) return;
    navigator.clipboard.writeText(text).then(() => {
      setCopyFeedback(label || "Copied");
      setTimeout(() => setCopyFeedback(null), 2000);
    });
  };

  const handleFetchCompetitors = () => {
    setCompetitorsError(null);
    setCompetitorsLoading(true);
    fetch("/api/aso/competitors", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(appId ? { app_id: appId } : {}),
    })
      .then((r) => r.json())
      .then((d) => {
        if (d.error) {
          setCompetitorsError(d.error);
          return;
        }
        setCompetitorResearch({
          apple: d.apple ?? { items: [], total_count: 0 },
          google: d.google ?? { items: [], total_count: 0 },
          run_at: d.run_at,
        });
      })
      .catch((e) => setCompetitorsError(e.message || "Failed to fetch competitors"))
      .finally(() => setCompetitorsLoading(false));
  };

  const integrationCount = integrations
    ? [integrations.appStoreConnect, integrations.googlePlay, integrations.perplexity, integrations.dataforseo, integrations.anthropic].filter(Boolean).length
    : 0;
  const integrationTotal = 5;

  if (appLoading || !appId) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8 flex items-center justify-center min-h-[200px]">
        <div className="flex items-center gap-2 text-white/60">
          <Loader2 className="w-6 h-6 animate-spin" />
          Loading…
        </div>
      </div>
    );
  }

  if (!selectedApp) {
    return null;
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between gap-4 mb-6">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 text-white/60 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to app selection
        </Link>
        <SignOutLink className="inline-flex items-center gap-2 text-white/60 hover:text-white transition-colors" />
      </div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center">
            <Smartphone className="w-6 h-6 text-white/70" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">ASO Command Center</h1>
            <p className="text-white/50 text-sm">
              {selectedApp.name} · Plan → Do → Check → Act
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative group">
            <select
              value={selectedCycleId ?? ""}
              onChange={(e) => setSelectedCycleId(e.target.value || null)}
              className="appearance-none px-3 py-1.5 pr-8 rounded-lg bg-white/5 border border-white/10 text-sm text-white/80 cursor-pointer focus:outline-none focus:ring-1 focus:ring-white/30"
            >
              {cyclesLoading ? (
                <option value="">Loading…</option>
              ) : cycles.length === 0 ? (
                <option value="">No cycle</option>
              ) : (
                cycles.map((c) => (
                  <option key={c.id} value={c.id} className="bg-black text-white">
                    {c.label} {c.planned_start || c.planned_end ? `· ${[c.planned_start, c.planned_end].filter(Boolean).join(" – ")}` : ""}
                  </option>
                ))
              )}
            </select>
            <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-white/50 pointer-events-none" />
          </div>
          {integrations != null && (
            <div className="flex items-center gap-1" title={`${integrationCount}/${integrationTotal} integrations connected`}>
              {["appStoreConnect", "googlePlay", "perplexity", "dataforseo", "anthropic"].map((k) => (
                <span
                  key={k}
                  className={`w-2 h-2 rounded-full ${integrations[k] ? "bg-emerald-400" : "bg-amber-400/80"}`}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      <nav className="flex gap-1 p-1 rounded-xl bg-white/5 border border-white/10 mb-6 overflow-x-auto">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setActiveTab(id)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
              activeTab === id ? "bg-white/10 text-white" : "text-white/60 hover:text-white/80 hover:bg-white/5"
            }`}
          >
            <Icon className="w-4 h-4 flex-shrink-0" />
            {label}
          </button>
        ))}
      </nav>

      {activeTab === "overview" && (
        <section className="space-y-4">
          <div className="p-4 rounded-xl bg-white/5 border border-white/10">
            <h2 className="text-sm font-semibold text-white/80 mb-2">Active cycle</h2>
            <p className="text-white/90">
              {cyclesLoading ? "Loading…" : selectedCycleId && cycles.length
                ? (cycles.find((c) => c.id === selectedCycleId)?.label ?? "—")
                : "No cycle — create one in Settings."}
            </p>
            {selectedCycleId && cycles.find((c) => c.id === selectedCycleId)?.planned_start && (
              <p className="text-white/50 text-xs mt-1">
                {[cycles.find((c) => c.id === selectedCycleId)?.planned_start, cycles.find((c) => c.id === selectedCycleId)?.planned_end].filter(Boolean).join(" – ")}
              </p>
            )}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="p-3 rounded-lg bg-white/5 border border-white/10">
              <p className="text-white/50 text-xs">Keywords tracked</p>
              <p className="text-white font-medium mt-0.5">{lastRun?.opportunityMapping?.opportunityCount ?? lastRun?.opportunityMapping?.opportunities?.length ?? 0}</p>
            </div>
            <div className="p-3 rounded-lg bg-white/5 border border-white/10">
              <p className="text-white/50 text-xs">Last pipeline run</p>
              <p className="text-white font-medium mt-0.5 text-sm">
                {lastRun?.opportunityMapping?.run_at ? new Date(lastRun.opportunityMapping.run_at).toLocaleDateString() : "—"}
              </p>
            </div>
            <div className="p-3 rounded-lg bg-white/5 border border-white/10">
              <p className="text-white/50 text-xs">Integrations</p>
              <p className="text-white font-medium mt-0.5">{integrationCount}/{integrationTotal}</p>
            </div>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setActiveTab("plan")}
              className="px-4 py-2 rounded-lg bg-accent text-white text-sm font-medium hover:opacity-90"
            >
              Run ASO pipeline
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("do")}
              className="px-4 py-2 rounded-lg bg-white/10 text-white/90 text-sm font-medium hover:bg-white/15"
            >
              View metadata drafts
            </button>
          </div>
        </section>
      )}

      {activeTab === "plan" && (
        <div className="space-y-6">
          <section className="p-4 rounded-xl bg-white/5 border border-white/10">
            <div className="flex items-center justify-between gap-4 mb-4 flex-wrap">
              <div>
                <h2 className="text-lg font-semibold text-white">Run ASO pipeline</h2>
                <p className="text-white/50 text-sm">
                  Store listing → (optional Perplexity/DataForSEO) → Claude filter (&lt;200 terms) → optional App Data rankings → opportunity scoring.
                </p>
              </div>
              <button
                onClick={handleRunPipeline}
                disabled={pipelineLoading}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-accent text-white font-medium hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-opacity"
              >
                {pipelineLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
                {pipelineLoading ? "Running…" : "Run"}
              </button>
            </div>
            <label className="block text-white/70 text-sm mb-2">Optional: add or override keywords (one per line or comma-separated). If empty, keywords are derived from your store listing.</label>
            <textarea
              value={keywordsInput}
              onChange={(e) => setKeywordsInput(e.target.value)}
              rows={3}
              className="w-full px-3 py-2 rounded-lg bg-black/30 border border-white/10 text-white placeholder-white/30 focus:border-accent/50 focus:ring-1 focus:ring-accent/30 outline-none resize-y"
              placeholder="Leave empty to use keywords from your store listing…"
            />
            <div className="flex flex-wrap gap-6 mt-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={usePerplexitySeeds} onChange={(e) => setUsePerplexitySeeds(e.target.checked)} className="rounded border-white/30 bg-black/30 text-accent focus:ring-accent/50" />
                <span className="text-white/70 text-sm">Perplexity seeds</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={useDataForSeoSuggestions} onChange={(e) => setUseDataForSeoSuggestions(e.target.checked)} className="rounded border-white/30 bg-black/30 text-accent focus:ring-accent/50" />
                <span className="text-white/70 text-sm">DataForSEO suggestions</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={useClaudeFilter} onChange={(e) => setUseClaudeFilter(e.target.checked)} className="rounded border-white/30 bg-black/30 text-accent focus:ring-accent/50" />
                <span className="text-white/70 text-sm">Claude filter (&lt;200)</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer" title="DataForSEO App Data: app store SERP rank per keyword.">
                <input type="checkbox" checked={useAppRankings} onChange={(e) => setUseAppRankings(e.target.checked)} className="rounded border-white/30 bg-black/30 text-accent focus:ring-accent/50" />
                <span className="text-white/70 text-sm">DataForSEO App Data (rankings)</span>
              </label>
            </div>
            {pipelineError && <p className="text-amber-400/90 text-sm mt-3">{pipelineError}</p>}
            {pipelineLoading && pipelineProgress.length > 0 && (
              <div className="mt-4 p-3 rounded-lg bg-black/20 border border-white/10 text-sm">
                <p className="text-white/70 font-medium mb-2">Pipeline progress</p>
                <ul className="space-y-1.5">
                  {pipelineProgress.map((p, i) => (
                    <li key={i} className="flex items-center gap-2 text-white/80">
                      {p.status === "running" && <Loader2 className="w-4 h-4 animate-spin flex-shrink-0 text-accent" />}
                      {p.status === "done" && <span className="text-emerald-400 flex-shrink-0">✓</span>}
                      {p.status === "skip" && <span className="text-white/40 flex-shrink-0">−</span>}
                      <span className="capitalize">{stepLabel(p.step)}</span>
                      <span className="text-white/50">—</span>
                      <span className="text-white/60">{p.message}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {pipelineResult && (
              <div className="mt-4 space-y-4">
                <div className="p-3 rounded-lg bg-black/20 border border-white/10 text-sm">
                  <p className="text-white/80 mb-2">{pipelineResult.message}</p>
                  <ul className="text-white/60 space-y-1">
                    {pipelineResult.steps?.store_listings != null && <li>Store listing: {pipelineResult.steps.store_listings.ok ? "✓" : `− ${pipelineResult.steps.store_listings.error || ""}`}</li>}
                    {pipelineResult.steps?.perplexity != null && <li>Perplexity: {pipelineResult.steps.perplexity.ok ? `✓ (${pipelineResult.steps.perplexity.discovered ?? 0} keywords)` : `✗ ${pipelineResult.steps.perplexity.error || ""}`}</li>}
                    {pipelineResult.steps?.dataforseo_suggestions != null && !pipelineResult.steps.dataforseo_suggestions.skip && <li>DataForSEO: {pipelineResult.steps.dataforseo_suggestions.ok ? `✓` : "−"}</li>}
                    {pipelineResult.steps?.claude_filter != null && !pipelineResult.steps.claude_filter.skip && <li>Claude filter: {pipelineResult.steps.claude_filter.ok ? `✓` : `✗ ${pipelineResult.steps.claude_filter.error || ""}`}</li>}
                    {pipelineResult.steps?.app_rankings != null && !pipelineResult.steps.app_rankings.skip && <li>App rankings: {pipelineResult.steps.app_rankings.ok ? "✓" : `✗ ${pipelineResult.steps.app_rankings.error || ""}`}</li>}
                    {pipelineResult.steps?.opportunity_scoring != null && <li>Opportunity scoring: {pipelineResult.steps.opportunity_scoring.ok ? `✓ ${pipelineResult.steps.opportunity_scoring.opportunityCount ?? ""}` : "✗"}</li>}
                  </ul>
                </div>
                {pipelineResult.analysis && (
                  <div className="p-4 rounded-lg bg-black/20 border border-white/10 text-sm">
                    <h3 className="text-white font-medium mb-3">Opportunities</h3>
                    <p className="text-white/70 mb-3"><strong className="text-white">{pipelineResult.analysis.opportunityCount}</strong> opportunities (of {pipelineResult.analysis.totalKeywords} keywords).</p>
                    {pipelineResult.analysis.topOpportunities?.length > 0 && (
                      <div className="overflow-x-auto rounded border border-white/10">
                        <table className="w-full text-xs">
                          <thead>
                            <tr className="border-b border-white/10 bg-white/5">
                              <th className="px-2 py-1.5 text-left text-white/70">Keyword</th>
                              <th className="px-2 py-1.5 text-left text-white/70">Android</th>
                              <th className="px-2 py-1.5 text-left text-white/70">iOS</th>
                            </tr>
                          </thead>
                          <tbody>
                            {pipelineResult.analysis.topOpportunities.map((o, i) => (
                              <tr key={i} className="border-b border-white/5">
                                <td className="px-2 py-1.5 text-white/90 whitespace-nowrap">{o.keyword}</td>
                                <td className="px-2 py-1.5"><span className={o.priorityAndroid === "high" ? "text-amber-400" : o.priorityAndroid === "medium" ? "text-sky-400" : "text-white/50"}>{o.placementAndroid || "—"}</span><p className="text-white/60 text-xs mt-0.5">{o.noteAndroid ?? "—"}</p></td>
                                <td className="px-2 py-1.5"><span className={o.priorityIos === "high" ? "text-amber-400" : o.priorityIos === "medium" ? "text-sky-400" : "text-white/50"}>{o.placementIos || "—"}</span><p className="text-white/60 text-xs mt-0.5">{o.noteIos ?? "—"}</p></td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </section>

          {lastRun?.opportunityMapping && !pipelineResult && (
            <section className="p-4 rounded-xl bg-white/5 border border-white/10">
              <h2 className="text-lg font-semibold text-white mb-1">Last run</h2>
              <p className="text-white/50 text-sm mb-4">
                {lastRun.opportunityMapping.run_at ? new Date(lastRun.opportunityMapping.run_at).toLocaleString() : "Saved run"} · <strong className="text-white/70">{lastRun.opportunityMapping.opportunityCount ?? lastRun.opportunityMapping.opportunities?.length ?? 0}</strong> opportunities
              </p>
              {lastRun.opportunityMapping.opportunities?.length > 0 && (
                <div className="overflow-x-auto rounded border border-white/10">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b border-white/10 bg-white/5">
                        <th className="px-2 py-1.5 text-left text-white/70">Keyword</th>
                        <th className="px-2 py-1.5 text-left text-white/70">Android</th>
                        <th className="px-2 py-1.5 text-left text-white/70">iOS</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(lastRun.opportunityMapping.opportunities.filter((o) => o.opportunity).slice(0, 15) || []).map((o, i) => (
                        <tr key={i} className="border-b border-white/5">
                          <td className="px-2 py-1.5 text-white/90 align-top whitespace-nowrap">{o.keyword}</td>
                          <td className="px-2 py-1.5 align-top min-w-[200px] max-w-[320px]">
                            <span className={o.priorityAndroid === "high" ? "text-amber-400" : o.priorityAndroid === "medium" ? "text-sky-400" : "text-white/50"}>{o.placementAndroid || "—"}</span>
                            <p className="text-white/60 mt-0.5 break-words whitespace-normal">{o.noteAndroid ?? "—"}</p>
                          </td>
                          <td className="px-2 py-1.5 align-top min-w-[200px] max-w-[320px]">
                            <span className={o.priorityIos === "high" ? "text-amber-400" : o.priorityIos === "medium" ? "text-sky-400" : "text-white/50"}>{o.placementIos || "—"}</span>
                            <p className="text-white/60 mt-0.5 break-words whitespace-normal">{o.noteIos ?? "—"}</p>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              <p className="text-white/40 text-xs mt-2">Run the pipeline again to refresh.</p>
            </section>
          )}

          <section className="p-4 rounded-xl bg-white/5 border border-white/10">
            <h2 className="text-lg font-semibold text-white mb-3">Competitors</h2>
            <p className="text-white/50 text-sm mb-4">Apps that rank for many of the same keywords as yours (DataForSEO Labs). Set APPSTORE_APP_ID and ANDROID_PACKAGE_NAME in env.</p>
            {competitorsLoading ? (
              <p className="text-white/50 text-sm flex items-center gap-2"><Loader2 className="w-4 h-4 animate-spin" /> Fetching competitors…</p>
            ) : (
              <>
                <button
                  type="button"
                  onClick={handleFetchCompetitors}
                  className="px-3 py-2 rounded-lg bg-white/10 text-white/90 text-sm font-medium hover:bg-white/15"
                >
                  Fetch competitors
                </button>
                {competitorsError && <p className="text-amber-400/90 text-sm mt-2">{competitorsError}</p>}
                {competitorResearch && (competitorResearch.apple?.items?.length > 0 || competitorResearch.google?.items?.length > 0) && (
                  <div className="mt-4 space-y-4">
                    {competitorResearch.run_at && <p className="text-white/50 text-xs">Last run: {new Date(competitorResearch.run_at).toLocaleString()}</p>}
                    {competitorResearch.google?.items?.length > 0 && (
                      <div>
                        <h3 className="text-sm font-semibold text-emerald-400/90 mb-2">Google Play</h3>
                        <div className="overflow-x-auto rounded border border-white/10">
                          <table className="w-full text-xs">
                            <thead>
                              <tr className="border-b border-white/10 bg-white/5">
                                <th className="px-2 py-1.5 text-left text-white/70">Competitor</th>
                                <th className="px-2 py-1.5 text-right text-white/70">Intersections</th>
                                <th className="px-2 py-1.5 text-right text-white/70">Avg position</th>
                                <th className="px-2 py-1.5 text-right text-white/70">Search vol.</th>
                                <th className="px-2 py-1.5 text-right text-white/70">#1 / #2–3 / #4–10</th>
                              </tr>
                            </thead>
                            <tbody>
                              {(competitorResearch.google.items || []).slice(0, 20).map((row, i) => (
                                <tr key={i} className="border-b border-white/5">
                                  <td className="px-2 py-1.5">
                                    <a href={`https://play.google.com/store/apps/details?id=${encodeURIComponent(row.app_id)}`} target="_blank" rel="noopener noreferrer" className="text-white/90 hover:underline truncate max-w-[180px] block">{row.app_id}</a>
                                  </td>
                                  <td className="px-2 py-1.5 text-right text-white/80">{row.intersections ?? "—"}</td>
                                  <td className="px-2 py-1.5 text-right text-white/80">{row.avg_position != null ? row.avg_position.toFixed(1) : "—"}</td>
                                  <td className="px-2 py-1.5 text-right text-white/80">{row.search_volume != null ? row.search_volume.toLocaleString() : "—"}</td>
                                  <td className="px-2 py-1.5 text-right text-white/70">{row.pos_1 ?? "—"} / {row.pos_2_3 ?? "—"} / {row.pos_4_10 ?? "—"}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}
                    {competitorResearch.apple?.items?.length > 0 && (
                      <div>
                        <h3 className="text-sm font-semibold text-emerald-400/90 mb-2">App Store</h3>
                        <div className="overflow-x-auto rounded border border-white/10">
                          <table className="w-full text-xs">
                            <thead>
                              <tr className="border-b border-white/10 bg-white/5">
                                <th className="px-2 py-1.5 text-left text-white/70">Competitor</th>
                                <th className="px-2 py-1.5 text-right text-white/70">Intersections</th>
                                <th className="px-2 py-1.5 text-right text-white/70">Avg position</th>
                                <th className="px-2 py-1.5 text-right text-white/70">Search vol.</th>
                                <th className="px-2 py-1.5 text-right text-white/70">#1 / #2–3 / #4–10</th>
                              </tr>
                            </thead>
                            <tbody>
                              {(competitorResearch.apple.items || []).slice(0, 20).map((row, i) => (
                                <tr key={i} className="border-b border-white/5">
                                  <td className="px-2 py-1.5">
                                    <a href={`https://apps.apple.com/app/id${encodeURIComponent(row.app_id)}`} target="_blank" rel="noopener noreferrer" className="text-white/90 hover:underline">{row.app_id}</a>
                                  </td>
                                  <td className="px-2 py-1.5 text-right text-white/80">{row.intersections ?? "—"}</td>
                                  <td className="px-2 py-1.5 text-right text-white/80">{row.avg_position != null ? row.avg_position.toFixed(1) : "—"}</td>
                                  <td className="px-2 py-1.5 text-right text-white/80">{row.search_volume != null ? row.search_volume.toLocaleString() : "—"}</td>
                                  <td className="px-2 py-1.5 text-right text-white/70">{row.pos_1 ?? "—"} / {row.pos_2_3 ?? "—"} / {row.pos_4_10 ?? "—"}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </>
            )}
          </section>

          <section className="p-4 rounded-xl bg-white/5 border border-white/10">
            <h2 className="text-lg font-semibold text-white mb-3">Past analysis results</h2>
            {snapshotsLoading ? (
              <p className="text-white/50 text-sm flex items-center gap-2"><Loader2 className="w-4 h-4 animate-spin" /> Loading history…</p>
            ) : pastRuns.length === 0 ? (
              <p className="text-white/50 text-sm">No past runs yet. Run the pipeline above to see analysis history here.</p>
            ) : (
              <>
                <p className="text-white/50 text-sm mb-4">Click a run to expand and see opportunities.</p>
                <ul className="space-y-2">
                  {pastRuns.map((run) => {
                    const runDate = run.run_at ? new Date(run.run_at) : (run.created_at ? new Date(run.created_at) : null);
                    const dateStr = runDate ? runDate.toLocaleString() : "—";
                    const count = run.opportunityCount ?? run.opportunities?.filter((o) => o.opportunity).length ?? run.opportunities?.length ?? 0;
                    const isExpanded = expandedRunId === run.id;
                    const opportunities = run.opportunities || [];
                    const topOpps = opportunities.filter((o) => o.opportunity).slice(0, 15);
                    return (
                      <li key={run.id} className="rounded-lg border border-white/10 bg-black/20 overflow-hidden">
                        <button type="button" onClick={() => setExpandedRunId(isExpanded ? null : run.id)} className="w-full flex items-center justify-between gap-4 px-3 py-2.5 text-left hover:bg-white/5 transition-colors">
                          <span className="text-white/90 text-sm">{dateStr}</span>
                          <span className="text-white/50 text-sm">{count} opportunities</span>
                          {isExpanded ? <ChevronDown className="w-4 h-4 text-white/50" /> : <ChevronRight className="w-4 h-4 text-white/50" />}
                        </button>
                        {isExpanded && topOpps.length > 0 && (
                          <div className="border-t border-white/10 p-3">
                            <div className="overflow-x-auto rounded border border-white/10">
                              <table className="w-full text-xs">
                                <thead>
                                  <tr className="border-b border-white/10 bg-white/5">
                                    <th className="px-2 py-1.5 text-left text-white/70">Keyword</th>
                                    <th className="px-2 py-1.5 text-left text-white/70">Android</th>
                                    <th className="px-2 py-1.5 text-left text-white/70">iOS</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {topOpps.map((o, i) => (
                                    <tr key={i} className="border-b border-white/5">
                                      <td className="px-2 py-1.5 text-white/90 align-top whitespace-nowrap">{o.keyword}</td>
                                      <td className="px-2 py-1.5 align-top min-w-[200px] max-w-[320px]"><span className={o.priorityAndroid === "high" ? "text-amber-400" : o.priorityAndroid === "medium" ? "text-sky-400" : "text-white/50"}>{o.placementAndroid || "—"}</span><p className="text-white/60 mt-0.5 break-words whitespace-normal">{o.noteAndroid ?? "—"}</p></td>
                                      <td className="px-2 py-1.5 align-top min-w-[200px] max-w-[320px]"><span className={o.priorityIos === "high" ? "text-amber-400" : o.priorityIos === "medium" ? "text-sky-400" : "text-white/50"}>{o.placementIos || "—"}</span><p className="text-white/60 mt-0.5 break-words whitespace-normal">{o.noteIos ?? "—"}</p></td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </>
            )}
          </section>
        </div>
      )}

      {activeTab === "do" && (
        <div className="space-y-6">
          {integrations != null && (integrations.googlePlay || integrations.appStoreConnect) && storeListings == null && storeListingsLoading && (
            <section className="p-4 rounded-xl bg-white/5 border border-white/10 flex items-center gap-3">
              <Loader2 className="w-5 h-5 animate-spin text-white/50" />
              <span className="text-white/60 text-sm">Loading store listing…</span>
            </section>
          )}
          {storeListings != null && (storeListings.googlePlay?.ok || storeListings.appStore?.ok) && (
            <section className="p-4 rounded-xl bg-white/5 border border-white/10">
          <div className="flex items-center justify-between gap-4 mb-4">
            <h2 className="text-sm font-semibold text-white/80">Current store listing</h2>
            <button
              type="button"
              onClick={refreshStoreListings}
              disabled={storeListingsLoading || (!integrations?.googlePlay && !integrations?.appStoreConnect)}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/10 text-white/80 text-xs font-medium hover:bg-white/15 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {storeListingsLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
              Refresh
            </button>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {storeListings.googlePlay?.ok && storeListings.googlePlay.data && (
              <div className="p-3 rounded-lg bg-black/20 border border-white/10">
                <h3 className="text-xs font-semibold text-emerald-400/90 uppercase tracking-wider mb-2">Google Play</h3>
                <p className="text-white/50 text-xs mb-2">{storeListings.googlePlay.data.packageName}</p>
                {(() => {
                  const list = storeListings.googlePlay.data.listings || [];
                  const en = list.find((l) => l.language === "en-US" || l.language === "en") || list[0];
                  if (!en) return <p className="text-white/50 text-sm">No listing data</p>;
                  return (
                    <div className="space-y-2 text-sm">
                      <div>
                        <span className="text-white/50 text-xs">Title</span>
                        <p className="text-white/90">{en.title || "—"}</p>
                      </div>
                      <div>
                        <span className="text-white/50 text-xs">Short description</span>
                        <p className="text-white/80 whitespace-pre-wrap">{en.shortDescription || "—"}</p>
                      </div>
                      <div>
                        <span className="text-white/50 text-xs">Full description</span>
                        <p className="text-white/70 text-xs max-h-32 overflow-y-auto whitespace-pre-wrap">{en.fullDescription || "—"}</p>
                      </div>
                      {list.length > 1 && <p className="text-white/40 text-xs">+{list.length - 1} other locale(s)</p>}
                    </div>
                  );
                })()}
              </div>
            )}
            {storeListings.appStore?.ok && storeListings.appStore.data && (
              <div className="p-3 rounded-lg bg-black/20 border border-white/10">
                <h3 className="text-xs font-semibold text-emerald-400/90 uppercase tracking-wider mb-2">App Store</h3>
                <p className="text-white/50 text-xs mb-2">App ID: {storeListings.appStore.data.appId}</p>
                {storeListings.appStore.data.appName && (
                  <div className="mb-2">
                    <span className="text-white/50 text-xs">App name</span>
                    <p className="text-white/90 font-medium">{storeListings.appStore.data.appName}</p>
                  </div>
                )}
                {(() => {
                  const locs = storeListings.appStore.data.localizations || [];
                  const en = locs.find((l) => l.locale === "en-US" || l.locale === "en") || locs[0];
                  if (!en) return <p className="text-white/50 text-sm">No localization data</p>;
                  return (
                    <div className="space-y-2 text-sm">
                      <div>
                        <span className="text-white/50 text-xs">Subtitle</span>
                        <p className="text-white/90">{en.subtitle ? en.subtitle : "— (not set in App Store Connect)"}</p>
                      </div>
                      {en.promotionalText && (
                        <div>
                          <span className="text-white/50 text-xs">Promotional text</span>
                          <p className="text-white/80 text-xs">{en.promotionalText}</p>
                        </div>
                      )}
                      <div>
                        <span className="text-white/50 text-xs">Keywords</span>
                        <p className="text-white/80">{en.keywords || "—"}</p>
                      </div>
                      <div>
                        <span className="text-white/50 text-xs">Description</span>
                        <p className="text-white/70 text-xs max-h-32 overflow-y-auto whitespace-pre-wrap">{en.description || "—"}</p>
                      </div>
                      {locs.length > 1 && <p className="text-white/40 text-xs">+{locs.length - 1} other locale(s)</p>}
                    </div>
                  );
                })()}
              </div>
            )}
          </div>
        </section>
          )}
          {metadataDrafts && (metadataDrafts.android || metadataDrafts.ios) && (
            <section className="p-4 rounded-xl bg-white/5 border border-white/10">
              <div className="flex items-center justify-between gap-4 mb-4">
                <h2 className="text-lg font-semibold text-white">Metadata drafts</h2>
                <button
                  type="button"
                  onClick={handleGenerateDrafts}
                  disabled={metadataDraftsLoading || !((lastRun?.opportunityMapping?.opportunities?.length ?? 0) > 0 || pastRuns.some((r) => (r.opportunities?.length ?? 0) > 0))}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/10 text-white/90 text-sm font-medium hover:bg-white/15 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {metadataDraftsLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                  Regenerate
                </button>
              </div>
              {metadataDrafts.run_at && <p className="text-white/50 text-xs mb-3">Generated {new Date(metadataDrafts.run_at).toLocaleString()}</p>}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                {metadataDrafts.android && (
                  <div className="p-3 rounded-lg bg-black/20 border border-white/10">
                    <h3 className="text-emerald-400/90 text-xs font-semibold uppercase mb-2">Google Play — draft</h3>
                    <div className="space-y-2">
                      <div className="flex justify-between gap-2 items-start">
                        <p><span className="text-white/50">Title (30):</span> <span className="text-white/90">{metadataDrafts.android.title || "—"}</span></p>
                        <button type="button" onClick={() => copyToClipboard(metadataDrafts.android?.title, "Title")} className="flex-shrink-0 p-1 rounded text-white/50 hover:text-white hover:bg-white/10" title="Copy"><Copy className="w-3.5 h-3.5" /></button>
                      </div>
                      <div className="flex justify-between gap-2 items-start">
                        <p><span className="text-white/50">Short (80):</span> <span className="text-white/80 break-words">{metadataDrafts.android.shortDescription || "—"}</span></p>
                        <button type="button" onClick={() => copyToClipboard(metadataDrafts.android?.shortDescription, "Short")} className="flex-shrink-0 p-1 rounded text-white/50 hover:text-white hover:bg-white/10" title="Copy"><Copy className="w-3.5 h-3.5" /></button>
                      </div>
                    </div>
                  </div>
                )}
                {metadataDrafts.ios && (
                  <div className="p-3 rounded-lg bg-black/20 border border-white/10">
                    <h3 className="text-emerald-400/90 text-xs font-semibold uppercase mb-2">App Store — draft</h3>
                    <div className="space-y-2">
                      <div className="flex justify-between gap-2 items-start">
                        <p><span className="text-white/50">Subtitle (30):</span> <span className="text-white/90">{metadataDrafts.ios.subtitle || "—"}</span></p>
                        <button type="button" onClick={() => copyToClipboard(metadataDrafts.ios?.subtitle, "Subtitle")} className="flex-shrink-0 p-1 rounded text-white/50 hover:text-white hover:bg-white/10" title="Copy"><Copy className="w-3.5 h-3.5" /></button>
                      </div>
                      <div className="flex justify-between gap-2 items-start">
                        <p><span className="text-white/50">Keywords (100):</span> <span className="text-white/80 break-words">{metadataDrafts.ios.keywords || "—"}</span></p>
                        <button type="button" onClick={() => copyToClipboard(metadataDrafts.ios?.keywords, "Keywords")} className="flex-shrink-0 p-1 rounded text-white/50 hover:text-white hover:bg-white/10" title="Copy"><Copy className="w-3.5 h-3.5" /></button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
              {copyFeedback && <p className="text-emerald-400/90 text-xs mt-2">{copyFeedback} copied</p>}
              <p className="text-white/40 text-xs mt-2">Copy into App Store Connect / Google Play Console. Run pipeline in Plan first to use latest opportunities.</p>
              <div className="mt-4 pt-4 border-t border-white/10">
                <p className="text-white/70 text-sm mb-2">Record what you applied (enables Check before/after later)</p>
                <button type="button" className="px-3 py-1.5 rounded-lg bg-white/10 text-white/80 text-sm font-medium hover:bg-white/15" disabled>Mark as applied (coming soon)</button>
              </div>
              {metadataDraftsError && <p className="text-amber-400/90 text-sm mt-2">{metadataDraftsError}</p>}
            </section>
          )}
          {(!metadataDrafts || (!metadataDrafts.android && !metadataDrafts.ios)) && (
            <section className="p-4 rounded-xl bg-white/5 border border-white/10">
              <h2 className="text-lg font-semibold text-white mb-1">Metadata drafts</h2>
              <p className="text-white/50 text-sm mb-3">Generate suggested title, subtitle, and keywords from your top opportunities (Claude). Run the ASO pipeline in Plan first.</p>
              <button
                type="button"
                onClick={handleGenerateDrafts}
                disabled={metadataDraftsLoading || !((lastRun?.opportunityMapping?.opportunities?.length ?? 0) > 0 || pastRuns.some((r) => (r.opportunities?.length ?? 0) > 0))}
                className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white/10 text-white/90 text-sm font-medium hover:bg-white/15 disabled:opacity-50 disabled:cursor-not-allowed"
                title={!lastRun?.opportunityMapping?.opportunities?.length && !pastRuns.some((r) => (r.opportunities?.length ?? 0) > 0) ? "Run the ASO pipeline first (Plan tab)" : undefined}
              >
                {metadataDraftsLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                Generate drafts
              </button>
              {metadataDraftsError && <p className="text-amber-400/90 text-sm mt-2">{metadataDraftsError}</p>}
            </section>
          )}
        </div>
      )}

      {activeTab === "check" && (
        <section className="p-6 rounded-xl bg-white/5 border border-white/10 text-center">
          <BarChart3 className="w-12 h-12 text-white/30 mx-auto mb-3" />
          <h2 className="text-lg font-semibold text-white mb-1">Check</h2>
          <p className="text-white/50 text-sm max-w-md mx-auto">
            Rankings over time, funnel metrics, and before/after cycle comparison will appear here once the data pipeline (GCS → BigQuery) and ingestion are in place.
          </p>
          <p className="text-white/40 text-xs mt-2">Run the pipeline to capture a baseline; then periodic ingestion will fill rankings and metrics.</p>
        </section>
      )}

      {activeTab === "act" && (
        <section className="p-6 rounded-xl bg-white/5 border border-white/10 text-center">
          <RotateCw className="w-12 h-12 text-white/30 mx-auto mb-3" />
          <h2 className="text-lg font-semibold text-white mb-1">Act</h2>
          <p className="text-white/50 text-sm max-w-md mx-auto">
            Per-keyword decisions (Keep / Replace / Reassess / Investigate) and cycle close will appear here once Check data is available.
          </p>
          <p className="text-white/40 text-xs mt-2">Decisions are only meaningful once ranking data is captured and shown in Check.</p>
        </section>
      )}

      {activeTab === "settings" && (
        <section className="space-y-6">
          <div className="p-4 rounded-xl bg-white/5 border border-white/10">
            <h2 className="text-sm font-semibold text-white/80 mb-3">Connection status</h2>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <li className="flex items-center gap-2">
                {integrations?.appStoreConnect ? <Check className="w-4 h-4 text-emerald-400 flex-shrink-0" /> : <X className="w-4 h-4 text-amber-400 flex-shrink-0" />}
                <span className={integrations?.appStoreConnect ? "text-white/80" : "text-white/60"}>App Store Connect</span>
                {!integrations?.appStoreConnect && integrations?.appStoreConnectError && <span className="text-white/50 text-xs truncate" title={integrations.appStoreConnectError}>{String(integrations.appStoreConnectError).slice(0, 35)}…</span>}
              </li>
              <li className="flex items-center gap-2">
                {integrations?.googlePlay ? <Check className="w-4 h-4 text-emerald-400 flex-shrink-0" /> : <X className="w-4 h-4 text-amber-400 flex-shrink-0" />}
                <span className={integrations?.googlePlay ? "text-white/80" : "text-white/60"}>Google Play</span>
                {!integrations?.googlePlay && integrations?.googlePlayError && <span className="text-white/50 text-xs truncate" title={integrations.googlePlayError}>{String(integrations.googlePlayError).slice(0, 35)}…</span>}
              </li>
              <li className="flex items-center gap-2">
                {integrations?.perplexity ? <Check className="w-4 h-4 text-emerald-400 flex-shrink-0" /> : <X className="w-4 h-4 text-amber-400 flex-shrink-0" />}
                <span className={integrations?.perplexity ? "text-white/80" : "text-white/60"}>Perplexity</span>
              </li>
              <li className="flex items-center gap-2">
                {integrations?.dataforseo ? <Check className="w-4 h-4 text-emerald-400 flex-shrink-0" /> : <X className="w-4 h-4 text-amber-400 flex-shrink-0" />}
                <span className={integrations?.dataforseo ? "text-white/80" : "text-white/60"}>DataForSEO</span>
              </li>
              <li className="flex items-center gap-2">
                {integrations?.anthropic ? <Check className="w-4 h-4 text-emerald-400 flex-shrink-0" /> : <X className="w-4 h-4 text-amber-400 flex-shrink-0" />}
                <span className={integrations?.anthropic ? "text-white/80" : "text-white/60"}>Claude (Anthropic)</span>
              </li>
            </ul>
            {integrations?.appStoreConnectError && <p className="text-white/50 text-xs mt-2" title={integrations.appStoreConnectError}>App Store: {integrations.appStoreConnectError}</p>}
            {integrations?.googlePlayError && <p className="text-white/50 text-xs mt-1" title={integrations.googlePlayError}>Google Play: {integrations.googlePlayError}</p>}
          </div>
          <div className="p-4 rounded-xl bg-white/5 border border-white/10">
            <h2 className="text-sm font-semibold text-white/80 mb-2">Cycle management</h2>
            <p className="text-white/50 text-sm mb-3">Create and manage ASO cycles (Plan/Do/Check/Act scope). Select the active cycle in the header.</p>
            <button
              type="button"
              onClick={() => {
                fetch("/api/aso/cycles", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ label: `Cycle ${(cycles?.length ?? 0) + 1}`, status: "active" }),
                })
                  .then((r) => r.json())
                  .then((d) => {
                    if (d.error) return;
                    setCycles((prev) => [d, ...prev]);
                    if (!selectedCycleId) setSelectedCycleId(d.id);
                  })
                  .catch(() => {});
              }}
              className="px-3 py-2 rounded-lg bg-white/10 text-white/90 text-sm font-medium hover:bg-white/15"
            >
              Create cycle
            </button>
            {cycles.length > 0 && (
              <ul className="mt-3 space-y-1.5 text-sm text-white/70">
                {cycles.slice(0, 10).map((c) => (
                  <li key={c.id} className="flex items-center justify-between gap-2">
                    <span>{c.label}</span>
                    <span className="text-white/50 text-xs">{c.status}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="p-4 rounded-xl bg-white/5 border border-white/10">
            <h2 className="text-sm font-semibold text-white/80 mb-2">App config</h2>
            <p className="text-white/50 text-sm">Package name, App Store app ID / bundle ID. Configure via environment variables (ANDROID_PACKAGE_NAME, APPSTORE_APP_ID, APPSTORE_BUNDLE_ID).</p>
          </div>
          <div className="p-4 rounded-xl bg-white/5 border border-white/10">
            <h2 className="text-sm font-semibold text-white/80 mb-2">Competitor list</h2>
            <p className="text-white/50 text-sm">Add competitors (app name, package / App Store ID) for gap discovery and research. Coming next: competitor list management and DataForSEO Labs app_competitors.</p>
          </div>
        </section>
      )}
    </div>
  );
}

export default function ASOCommandCenterPage() {
  return (
    <Suspense fallback={null}>
      <ASOCommandCenterPageContent />
    </Suspense>
  );
}
