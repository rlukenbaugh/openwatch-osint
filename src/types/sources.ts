export type ProviderSourceKind = "EVENT" | "WEBCAM" | "TOOL" | "LINK";

export type ProviderRunStatus = "SUCCESS" | "ERROR";

export type ProviderRunSummary = {
  id: string;
  status: ProviderRunStatus;
  startedAt: string;
  finishedAt: string | null;
  durationMs: number | null;
  itemCount: number | null;
  errorMessage: string | null;
  usedFallback: boolean;
  metadata: Record<string, unknown>;
};

export type ProviderSourceRecord = {
  id: string;
  key: string;
  name: string;
  kind: ProviderSourceKind;
  category: string | null;
  enabled: boolean;
  isDefault: boolean;
  coverageRegion: string | null;
  coverageCountry: string | null;
  requiresApiKey: boolean;
  description: string | null;
  config: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
  lastRun: ProviderRunSummary | null;
};
