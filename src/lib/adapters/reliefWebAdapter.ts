import { createMockEvents } from "@/lib/mock/mockEvents";
import type { ProviderAdapter } from "@/lib/adapters/types";
import type { NormalizedEvent, SeverityLevel } from "@/types/events";

type ReliefWebReport = {
  id: string | number;
  fields?: {
    title?: string;
    body?: string;
    date?: {
      created?: string;
    };
    origin?: string;
    source?: Array<{
      shortname?: string;
      name?: string;
    }>;
    country?: Array<{
      name?: string;
      iso3?: string;
    }>;
    primary_country?: {
      name?: string;
      iso3?: string;
      location?: {
        lat?: number;
        lon?: number;
      };
    };
    url_alias?: string;
  };
};

type ReliefWebResponse = {
  data?: ReliefWebReport[];
};

function scoreSeverity(text: string): SeverityLevel {
  const lower = text.toLowerCase();
  if (/(conflict|violence|evacuat|fatal|earthquake|flood|wildfire|outbreak|cholera|attack)/.test(lower)) return 5;
  if (/(emergency|displacement|disaster|storm|urgent|humanitarian)/.test(lower)) return 4;
  if (/(response|alert|warning|rainfall|drought)/.test(lower)) return 3;
  return 2;
}

function summarize(text: string): string {
  return text.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 280) || "No summary available.";
}

export const reliefWebAdapter: ProviderAdapter = {
  key: "reliefweb",
  category: "news",
  fetchEvents: async (): Promise<NormalizedEvent[]> => {
    try {
      const appName = process.env.RELIEFWEB_APPNAME?.trim();
      if (!appName) {
        return [];
      }

      const url = `https://api.reliefweb.int/v2/reports?appname=${encodeURIComponent(appName)}&limit=15&profile=full&sort[]=date.created:desc`;
      const response = await fetch(url, {
        next: { revalidate: 600 }
      });
      if (!response.ok) {
        if (response.status === 403) {
          return [];
        }
        throw new Error("ReliefWeb fetch failed");
      }

      const payload = (await response.json()) as ReliefWebResponse;
      const reports = payload.data || [];

      return reports
        .filter((report) => report.fields?.title)
        .map((report, index) => {
          const title = report.fields?.title || "ReliefWeb report";
          const body = report.fields?.body || "";
          const summary = summarize(body);
          const severity = scoreSeverity(`${title} ${summary}`);
          const primaryCountry = report.fields?.primary_country;
          const country = primaryCountry?.name || report.fields?.country?.[0]?.name || "International";
          const lat = primaryCountry?.location?.lat ?? 0;
          const lng = primaryCountry?.location?.lon ?? 0;
          const sourceName =
            report.fields?.source?.[0]?.shortname ||
            report.fields?.source?.[0]?.name ||
            report.fields?.origin ||
            "ReliefWeb";

          return {
            id: `reliefweb-${report.id}-${index}`,
            source: `ReliefWeb · ${sourceName}`,
            category: "news",
            title,
            summary,
            location: {
              lat,
              lng,
              country,
              region: "Global"
            },
            severity,
            timestamp: new Date(report.fields?.date?.created || Date.now()).toISOString(),
            url: report.fields?.url_alias || "https://reliefweb.int/updates",
            tags: ["reliefweb", "humanitarian", country]
          } satisfies NormalizedEvent;
        });
    } catch {
      return createMockEvents("news", 8, "ReliefWeb (Mock Fallback)");
    }
  }
};
