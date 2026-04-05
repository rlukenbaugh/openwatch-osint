import type { Dashboard, ProviderPreset, ProviderRun, ProviderSource } from "@prisma/client";
import type { DashboardLayout } from "@/types/dashboard";
import type { ProviderRunSummary, ProviderSourceRecord } from "@/types/sources";
import type { WorkspacePresetRecord } from "@/types/workspace";

export function mapDashboardRow(row: Dashboard): DashboardLayout {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    isPreset: row.isPreset,
    layout: JSON.parse(row.layoutJson),
    widgets: JSON.parse(row.widgetsJson)
  };
}

function safeParseObject(value: string): Record<string, unknown> {
  try {
    const parsed = JSON.parse(value);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

function safeParseArray<T>(value: string): T[] {
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

export function mapProviderRunRow(row: ProviderRun): ProviderRunSummary {
  return {
    id: row.id,
    status: row.status,
    startedAt: row.startedAt.toISOString(),
    finishedAt: row.finishedAt?.toISOString() ?? null,
    durationMs: row.durationMs,
    itemCount: row.itemCount,
    errorMessage: row.errorMessage,
    usedFallback: row.usedFallback,
    metadata: safeParseObject(row.metadataJson)
  };
}

export function mapProviderSourceRow(
  row: ProviderSource & {
    runs?: ProviderRun[];
  }
): ProviderSourceRecord {
  const latestRun = row.runs?.[0] ? mapProviderRunRow(row.runs[0]) : null;

  return {
    id: row.id,
    key: row.key,
    name: row.name,
    kind: row.kind,
    category: row.category,
    enabled: row.enabled,
    isDefault: row.isDefault,
    coverageRegion: row.coverageRegion,
    coverageCountry: row.coverageCountry,
    requiresApiKey: row.requiresApiKey,
    description: row.description,
    config: safeParseObject(row.configJson),
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    lastRun: latestRun
  };
}

export function mapWorkspacePresetRow(row: ProviderPreset): WorkspacePresetRecord {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    isSystem: row.isSystem,
    sourceKeys: safeParseArray<string>(row.sourceKeysJson),
    panelLayout: safeParseArray(row.panelLayoutJson)
  };
}
