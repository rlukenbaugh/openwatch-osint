"use client";

import { useEffect, useMemo, useState } from "react";
import { RefreshCw } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import type { ProviderSourceRecord } from "@/types/sources";

export default function SourcesPage() {
  const [sources, setSources] = useState<ProviderSourceRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState("");
  const [enabledFilter, setEnabledFilter] = useState("");
  const [error, setError] = useState<string | null>(null);

  const loadSources = async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (query.trim()) params.set("query", query.trim());
      if (kind) params.set("kind", kind);
      if (enabledFilter) params.set("enabled", enabledFilter);

      const res = await fetch(`/api/sources?${params.toString()}`, { cache: "no-store" });
      if (!res.ok) {
        throw new Error("Failed to load sources");
      }

      const payload = (await res.json()) as {
        sources?: ProviderSourceRecord[];
      };
      setSources(payload.sources || []);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Unknown source load error");
      setSources([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadSources();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, kind, enabledFilter]);

  const summary = useMemo(() => {
    const total = sources.length;
    const enabled = sources.filter((source) => source.enabled).length;
    const eventSources = sources.filter((source) => source.kind === "EVENT").length;
    const webcamSources = sources.filter((source) => source.kind === "WEBCAM").length;
    const launcherSources = sources.filter((source) => source.kind === "TOOL" || source.kind === "LINK").length;
    return { total, enabled, eventSources, webcamSources, launcherSources };
  }, [sources]);

  const updateSource = async (source: ProviderSourceRecord, patch: Partial<ProviderSourceRecord>) => {
    setSavingId(source.id);
    setError(null);
    try {
      const res = await fetch(`/api/sources/${source.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch)
      });

      if (!res.ok) {
        throw new Error("Failed to update source");
      }

      const payload = (await res.json()) as { source?: ProviderSourceRecord };
      if (!payload.source) {
        throw new Error("Updated source payload missing");
      }

      setSources((current) =>
        current.map((item) => (item.id === payload.source?.id ? payload.source : item))
      );
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Unknown source update error");
    } finally {
      setSavingId(null);
    }
  };

  return (
    <AppShell
      title="Source Registry"
      subtitle="Manage enabled providers and inspect the most recent execution result for each source"
      onRefresh={() => {
        void loadSources();
      }}
    >
      <div className="space-y-3">
        <section className="grid gap-3 md:grid-cols-5">
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Total sources</CardDescription>
              <CardTitle>{summary.total}</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Enabled now</CardDescription>
              <CardTitle>{summary.enabled}</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Event sources</CardDescription>
              <CardTitle>{summary.eventSources}</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Webcam sources</CardDescription>
              <CardTitle>{summary.webcamSources}</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Launchers</CardDescription>
              <CardTitle>{summary.launcherSources}</CardTitle>
            </CardHeader>
          </Card>
        </section>

        <section className="grid gap-2 rounded-xl border border-border/70 bg-panel/85 p-3 md:grid-cols-[minmax(0,1fr)_180px_180px_120px]">
          <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search key, name, region, country..." />
          <Select value={kind} onChange={(event) => setKind(event.target.value)}>
            <option value="">All kinds</option>
            <option value="EVENT">Event</option>
            <option value="WEBCAM">Webcam</option>
            <option value="TOOL">Tool</option>
            <option value="LINK">Link</option>
          </Select>
          <Select value={enabledFilter} onChange={(event) => setEnabledFilter(event.target.value)}>
            <option value="">All states</option>
            <option value="true">Enabled</option>
            <option value="false">Disabled</option>
          </Select>
          <Button variant="secondary" onClick={() => void loadSources()} disabled={loading} className="gap-2">
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            Reload
          </Button>
        </section>

        {error ? <p className="rounded-md border border-danger/40 bg-danger/10 p-2 text-sm text-danger">{error}</p> : null}

        <section className="grid gap-3 xl:grid-cols-2">
          {sources.map((source) => (
            <Card key={source.id}>
              <CardHeader>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <CardTitle>{source.name}</CardTitle>
                    <CardDescription className="mt-1">
                      {source.key} · {source.kind} · {source.category || "uncategorized"}
                    </CardDescription>
                  </div>
                  <div className="flex flex-wrap items-center justify-end gap-2">
                    <Badge variant={source.enabled ? "success" : "muted"}>
                      {source.enabled ? "enabled" : "disabled"}
                    </Badge>
                    <Badge variant={source.requiresApiKey ? "warning" : "default"}>
                      {source.requiresApiKey ? "key required" : "public"}
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-sm text-fg/75">{source.description || "No source description yet."}</p>
                <div className="grid gap-2 text-xs text-fg/70 sm:grid-cols-2">
                  <div>Coverage region: {source.coverageRegion || "Unspecified"}</div>
                  <div>Coverage country: {source.coverageCountry || "Mixed / Global"}</div>
                  <div>Default source: {source.isDefault ? "Yes" : "No"}</div>
                  <div>Updated: {new Date(source.updatedAt).toLocaleString()}</div>
                </div>

                <div className="rounded-lg border border-border/70 bg-panel/70 p-3 text-xs">
                  <p className="font-medium text-fg/85">Latest run</p>
                  {source.lastRun ? (
                    <div className="mt-2 space-y-1 text-fg/70">
                      <p>
                        Status:{" "}
                        <span className={source.lastRun.status === "SUCCESS" ? "text-success" : "text-danger"}>
                          {source.lastRun.status.toLowerCase()}
                        </span>
                      </p>
                      <p>Started: {new Date(source.lastRun.startedAt).toLocaleString()}</p>
                      <p>Duration: {source.lastRun.durationMs ?? 0} ms</p>
                      <p>Items: {source.lastRun.itemCount ?? 0}</p>
                      <p>Fallback used: {source.lastRun.usedFallback ? "Yes" : "No"}</p>
                      {source.lastRun.errorMessage ? (
                        <p className="text-danger">Error: {source.lastRun.errorMessage}</p>
                      ) : null}
                    </div>
                  ) : (
                    <p className="mt-2 text-fg/60">No runs recorded yet.</p>
                  )}
                </div>

                <div className="flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    variant={source.enabled ? "secondary" : "default"}
                    disabled={savingId === source.id}
                    onClick={() => void updateSource(source, { enabled: !source.enabled })}
                  >
                    {source.enabled ? "Disable" : "Enable"}
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    disabled={savingId === source.id}
                    onClick={() => void updateSource(source, { isDefault: !source.isDefault })}
                  >
                    {source.isDefault ? "Unset default" : "Mark default"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </section>

        {!sources.length && !loading ? (
          <p className="text-sm text-fg/65">No sources matched the current filters.</p>
        ) : null}
      </div>
    </AppShell>
  );
}
