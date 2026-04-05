import { aviationAdapter } from "@/lib/adapters/aviationAdapter";
import { cyberAdapter } from "@/lib/adapters/cyberAdapter";
import { eonetWildfireAdapter } from "@/lib/adapters/eonetWildfireAdapter";
import { earthquakeAdapter } from "@/lib/adapters/earthquakeAdapter";
import { marketAdapter } from "@/lib/adapters/marketAdapter";
import { newsAdapter } from "@/lib/adapters/newsAdapter";
import { reliefWebAdapter } from "@/lib/adapters/reliefWebAdapter";
import { weatherAdapter } from "@/lib/adapters/weatherAdapter";
import type { ProviderAdapter } from "@/lib/adapters/types";
import { getEnabledSourceKeys, isSourceEnabled } from "@/lib/services/providerRegistry";
import { recordProviderRun } from "@/lib/services/providerRuns";
import { dedupeById } from "@/lib/utils";
import type { NormalizedEvent } from "@/types/events";

export const adapters: ProviderAdapter[] = [
  newsAdapter,
  reliefWebAdapter,
  earthquakeAdapter,
  weatherAdapter,
  eonetWildfireAdapter,
  aviationAdapter,
  cyberAdapter,
  marketAdapter
];

type EventCache = {
  ts: number;
  events: NormalizedEvent[];
  sourceKeySignature: string;
};

let cache: EventCache | null = null;
// Short in-memory cache prevents hammering public feeds during rapid UI refreshes.
const cacheTtlMs = 2 * 60 * 1000;

export async function collectAllEvents(forceRefresh = false): Promise<NormalizedEvent[]> {
  const enabledKeys = await getEnabledSourceKeys("EVENT");
  const enabledAdapters = adapters.filter((adapter) => enabledKeys.includes(adapter.key));
  const sourceKeySignature = enabledAdapters.map((adapter) => adapter.key).sort().join("|");
  const now = Date.now();
  if (!forceRefresh && cache && cache.sourceKeySignature === sourceKeySignature && now - cache.ts < cacheTtlMs) {
    return cache.events;
  }

  if (!enabledAdapters.length) {
    cache = { ts: now, events: [], sourceKeySignature };
    return [];
  }

  const settled = await Promise.allSettled(
    enabledAdapters.map(async (adapter) => {
      const startedAt = new Date();
      try {
        const events = await adapter.fetchEvents();
        const usedFallback = events.some((event) => event.source.includes("Mock Fallback"));
        await recordProviderRun({
          key: adapter.key,
          status: "SUCCESS",
          startedAt,
          itemCount: events.length,
          usedFallback,
          metadata: {
            category: adapter.category
          }
        });
        return events;
      } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown adapter error";
        await recordProviderRun({
          key: adapter.key,
          status: "ERROR",
          startedAt,
          errorMessage: message,
          metadata: {
            category: adapter.category
          }
        });
        throw error;
      }
    })
  );
  const merged: NormalizedEvent[] = [];

  for (const [index, result] of settled.entries()) {
    if (result.status === "fulfilled") {
      merged.push(...result.value);
      continue;
    }

    console.warn(`[events] Adapter "${enabledAdapters[index]?.key ?? "unknown"}" failed`, result.reason);
  }

  const deduped = dedupeById(merged).sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );
  cache = { ts: now, events: deduped, sourceKeySignature };
  return deduped;
}

export async function collectEventsByProvider(providerKey: string): Promise<NormalizedEvent[]> {
  const enabled = await isSourceEnabled(providerKey, "EVENT");
  if (!enabled) return [];

  const provider = adapters.find((a) => a.key === providerKey);
  if (!provider) return [];
  return provider.fetchEvents();
}
