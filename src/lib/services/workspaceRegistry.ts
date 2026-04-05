import { spawn } from "node:child_process";
import { prisma } from "@/lib/db/prisma";
import { mapProviderSourceRow, mapWorkspacePresetRow } from "@/lib/db/serializers";
import type { WorkspacePayload } from "@/types/workspace";

const ACTIVE_PRESET_SETTING_KEY = "defaultWorkspacePresetName";

export async function getWorkspacePayload(): Promise<WorkspacePayload> {
  const [activeSetting, presetRows, sourceRows] = await Promise.all([
    prisma.appSetting.findUnique({ where: { key: ACTIVE_PRESET_SETTING_KEY } }),
    prisma.providerPreset.findMany({ orderBy: [{ isSystem: "desc" }, { name: "asc" }] }),
    prisma.providerSource.findMany({
      include: {
        runs: {
          orderBy: { startedAt: "desc" },
          take: 1
        }
      },
      orderBy: [{ kind: "asc" }, { category: "asc" }, { name: "asc" }]
    })
  ]);

  const presets = presetRows.map(mapWorkspacePresetRow);

  return {
    activePresetName: activeSetting?.value || presets[0]?.name || "",
    presets,
    sources: sourceRows.map(mapProviderSourceRow)
  };
}

export async function setActiveWorkspacePreset(name: string): Promise<void> {
  await prisma.appSetting.upsert({
    where: { key: ACTIVE_PRESET_SETTING_KEY },
    update: { value: name },
    create: { key: ACTIVE_PRESET_SETTING_KEY, value: name }
  });
}

function spawnDetached(command: string, args: string[]) {
  const child = spawn(command, args, {
    detached: true,
    stdio: "ignore",
    windowsHide: true
  });
  child.unref();
}

function openUrl(url: string) {
  if (process.platform === "win32") {
    spawnDetached("cmd.exe", ["/c", "start", "", url]);
    return;
  }

  spawnDetached("xdg-open", [url]);
}

function readLaunchConfig(configJson: string): {
  command: string | null;
  args: string[];
  launchUrl: string | null;
} {
  try {
    const parsed = JSON.parse(configJson) as {
      command?: unknown;
      args?: unknown;
      launchUrl?: unknown;
    };

    return {
      command: typeof parsed.command === "string" && parsed.command.trim() ? parsed.command : null,
      args: Array.isArray(parsed.args) ? parsed.args.filter((value): value is string => typeof value === "string") : [],
      launchUrl: typeof parsed.launchUrl === "string" && parsed.launchUrl.trim() ? parsed.launchUrl : null
    };
  } catch {
    return {
      command: null,
      args: [],
      launchUrl: null
    };
  }
}

export async function launchWorkspaceSource(sourceKey: string) {
  const row = await prisma.providerSource.findUnique({ where: { key: sourceKey } });
  if (!row) {
    throw new Error("Launch source not found.");
  }
  if (!row.enabled) {
    throw new Error("Launch source is disabled.");
  }

  const launchConfig = readLaunchConfig(row.configJson);

  if (row.kind === "LINK") {
    if (!launchConfig.launchUrl) {
      throw new Error("Launch URL is not configured.");
    }

    openUrl(launchConfig.launchUrl);
    return mapProviderSourceRow(row);
  }

  if (row.kind !== "TOOL") {
    throw new Error("Only tool and link sources can be launched from the workspace.");
  }

  if (!launchConfig.command) {
    throw new Error("Command path is not configured.");
  }

  spawnDetached(launchConfig.command, launchConfig.args);
  return mapProviderSourceRow(row);
}
