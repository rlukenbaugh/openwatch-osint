import type { EventCategory } from "@/types/events";
import type { ProviderSourceRecord } from "@/types/sources";

export type WorkspacePanelType = "mission" | "launchpad" | "eventFeed" | "sources";

export type WorkspacePanel = {
  id: string;
  title: string;
  subtitle: string;
  type: WorkspacePanelType;
  config?: {
    categories?: EventCategory[];
  };
};

export type WorkspacePresetRecord = {
  id: string;
  name: string;
  description: string | null;
  isSystem: boolean;
  sourceKeys: string[];
  panelLayout: WorkspacePanel[];
};

export type WorkspacePayload = {
  activePresetName: string;
  presets: WorkspacePresetRecord[];
  sources: ProviderSourceRecord[];
};

export type WorkspaceRunRecord = {
  id: string;
  sourceId: string;
  sourceKey: string;
  sourceName: string;
  status: "SUCCESS" | "ERROR";
  startedAt: string;
  finishedAt: string | null;
  durationMs: number | null;
  itemCount: number | null;
  errorMessage: string | null;
  usedFallback: boolean;
};
