import { createMockEvents } from "@/lib/mock/mockEvents";
import type { ProviderAdapter } from "@/lib/adapters/types";
import type { NormalizedEvent, SeverityLevel } from "@/types/events";

type EonetGeometry = {
  date?: string;
  coordinates?: [number, number];
};

type EonetEvent = {
  id?: string;
  title?: string;
  description?: string;
  link?: string;
  categories?: Array<{ title?: string }>;
  geometry?: EonetGeometry[];
};

type EonetResponse = {
  events?: EonetEvent[];
};

function scoreSeverity(title: string): SeverityLevel {
  const lower = title.toLowerCase();
  if (/(wildfire|bushfire|forest fire|major fire)/.test(lower)) return 5;
  if (/(smoke|thermal anomaly|vegetation fire)/.test(lower)) return 4;
  return 3;
}

export const eonetWildfireAdapter: ProviderAdapter = {
  key: "wildfires",
  category: "weather",
  fetchEvents: async (): Promise<NormalizedEvent[]> => {
    try {
      const response = await fetch("https://eonet.gsfc.nasa.gov/api/v3/events?status=open&category=wildfires", {
        next: { revalidate: 600 }
      });
      if (!response.ok) {
        throw new Error("EONET wildfire fetch failed");
      }

      const payload = (await response.json()) as EonetResponse;
      const events = payload.events || [];

      return events
        .filter((event) => event.geometry?.[0]?.coordinates)
        .slice(0, 20)
        .map((event, index) => {
          const geometry = event.geometry?.[0];
          const coordinates = geometry?.coordinates || [0, 0];
          const lng = coordinates[0] ?? 0;
          const lat = coordinates[1] ?? 0;
          const title = event.title || "Wildfire event";
          const severity = scoreSeverity(title);
          const categoryLabel =
            event.categories?.map((item) => item.title).filter(Boolean).join(", ") || "Wildfires";

          return {
            id: `eonet-${event.id || index}`,
            source: "NASA EONET",
            category: "weather",
            title,
            summary: `${categoryLabel} reported via NASA EONET open events feed.`,
            location: {
              lat,
              lng,
              country: "International",
              region: "Global"
            },
            severity,
            timestamp: new Date(geometry?.date || Date.now()).toISOString(),
            url: event.link || "https://eonet.gsfc.nasa.gov/",
            tags: ["wildfire", "eonet", categoryLabel]
          } satisfies NormalizedEvent;
        });
    } catch {
      return createMockEvents("weather", 6, "NASA EONET (Mock Fallback)");
    }
  }
};
