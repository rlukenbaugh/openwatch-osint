import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { getEnabledSourceKeys } from "@/lib/services/providerRegistry";
import { defaultAllProviders, fetchFromProviders, parseProviderList } from "@/lib/webcams/adapters";
import { loadWebcamSources, monitorAndPersistChecks, upsertWebcamSources } from "@/lib/webcams/store";
import { searchWebcams } from "@/lib/webcams/registry";
import { monitorPublicWebcams } from "@/lib/webcams/monitor";
import type { WebcamProviderKey } from "@/types/webcam";

const WEBCAM_SYNC_SETTING_KEY = "webcams.lastSyncAt";
const WEBCAM_SYNC_TTL_MS = 15 * 60 * 1000;

async function readLastWebcamSyncAt(): Promise<Date | null> {
  const row = await prisma.appSetting.findUnique({
    where: { key: WEBCAM_SYNC_SETTING_KEY }
  });
  if (!row) return null;

  const parsed = new Date(row.value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

async function writeLastWebcamSyncAt(timestamp: Date) {
  await prisma.appSetting.upsert({
    where: { key: WEBCAM_SYNC_SETTING_KEY },
    update: { value: timestamp.toISOString() },
    create: { key: WEBCAM_SYNC_SETTING_KEY, value: timestamp.toISOString() }
  });
}

export async function GET(request: NextRequest) {
  try {
    const params = request.nextUrl.searchParams;
    const query = params.get("query") || "";
    const region = params.get("region") || "";
    const country = params.get("country") || "";
    const tag = params.get("tag") || "";
    const monitor = params.get("monitor") === "1";
    const sync = params.get("sync") === "1";
    const providerParam = params.get("providers");
    const providers = parseProviderList(params.get("providers"));
    const forceRefresh = params.get("forceRefresh") === "1";
    const limit = Number(params.get("limit") || "50");
    const offset = Number(params.get("offset") || "0");
    const enabledSourceKeys = await getEnabledSourceKeys("WEBCAM");
    const enabledSet = new Set(enabledSourceKeys);
    const enabledAdapterProviders = defaultAllProviders().filter((provider) => enabledSet.has(provider)) as WebcamProviderKey[];
    const requestedProviders = providers.filter((provider) => enabledSet.has(provider));
    const effectiveAdapterProviders = providerParam ? requestedProviders : enabledAdapterProviders;
    const providersToSync = effectiveAdapterProviders;
    const curatedEnabled = enabledSet.has("CURATED");
    const allowCuratedFallback =
      curatedEnabled && (!providerParam || providerParam.toUpperCase().includes("CURATED"));

    const lastSyncAt = await readLastWebcamSyncAt();
    const shouldSync =
      sync &&
      (forceRefresh || !lastSyncAt || Date.now() - lastSyncAt.getTime() >= WEBCAM_SYNC_TTL_MS);

    if (shouldSync) {
      const fetched = await fetchFromProviders(providersToSync, {
        ohgoApiKey: process.env.OHGO_API_KEY,
        ohgoApiBaseUrl: process.env.OHGO_API_BASE_URL,
        faaApiKey: process.env.FAA_WEATHERCAMS_API_KEY,
        faaApiBaseUrl: process.env.FAA_WEATHERCAMS_API_URL
      });
      if (fetched.length) {
        await upsertWebcamSources(fetched);
        await writeLastWebcamSyncAt(new Date());
      }
    }

    const loaded =
      effectiveAdapterProviders.length > 0
        ? await loadWebcamSources({
            query,
            region,
            country,
            tag,
            providers: effectiveAdapterProviders,
            limit: Number.isNaN(limit) ? 50 : limit,
            offset: Number.isNaN(offset) ? 0 : offset
          })
        : { total: 0, rows: [] };

    const curatedFallback = allowCuratedFallback ? searchWebcams({ query, region, country, tag }) : [];
    const matches =
      loaded.total > 0
        ? loaded.rows
        : curatedFallback.slice(
            Number.isNaN(offset) ? 0 : offset,
            (Number.isNaN(offset) ? 0 : offset) + (Number.isNaN(limit) ? 50 : limit)
          );

    if (!monitor) {
      return NextResponse.json({
        webcams: matches,
        monitored: false,
        source: loaded.total > 0 ? "database" : "curated-fallback",
        total: loaded.total > 0 ? loaded.total : curatedFallback.length
      });
    }

    const monitored =
      loaded.total > 0
        ? await monitorAndPersistChecks(loaded.rows, { forceRefresh })
        : {
            statuses: (await monitorPublicWebcams(matches, { concurrency: 8 })).map((status) => ({ ...status, statusOrigin: "live" as const })),
            liveChecked: matches.length,
            deferred: 0
          };
    return NextResponse.json({
      webcams: monitored.statuses,
      monitored: true,
      source: loaded.total > 0 ? "database" : "curated-fallback",
      total: loaded.total > 0 ? loaded.total : curatedFallback.length,
      monitoringNote:
        monitored.deferred > 0
          ? `Live status was refreshed for ${monitored.liveChecked} visible cameras on this page; ${monitored.deferred} more are showing cached or deferred status to stay under provider rate limits.`
          : forceRefresh
            ? `Live status was refreshed for all ${monitored.liveChecked} visible cameras on this page.`
            : undefined
    });
  } catch (error) {
    return NextResponse.json(
      {
        error: "Failed to fetch webcams",
        details: error instanceof Error ? error.message : "Unknown error"
      },
      { status: 500 }
    );
  }
}
