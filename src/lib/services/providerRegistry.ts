import type { ProviderSourceKind } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";

type SourceRegistryCache = {
  ts: number;
  keysByKind: Map<ProviderSourceKind, string[]>;
};

const registryCacheTtlMs = 30 * 1000;
let registryCache: SourceRegistryCache | null = null;

async function loadEnabledSourceKeysByKind(): Promise<Map<ProviderSourceKind, string[]>> {
  const now = Date.now();
  if (registryCache && now - registryCache.ts < registryCacheTtlMs) {
    return registryCache.keysByKind;
  }

  const rows = await prisma.providerSource.findMany({
    where: { enabled: true },
    select: { key: true, kind: true },
    orderBy: { key: "asc" }
  });

  const keysByKind = new Map<ProviderSourceKind, string[]>();
  for (const row of rows) {
    const existing = keysByKind.get(row.kind) ?? [];
    existing.push(row.key);
    keysByKind.set(row.kind, existing);
  }

  registryCache = { ts: now, keysByKind };
  return keysByKind;
}

export async function getEnabledSourceKeys(kind: ProviderSourceKind): Promise<string[]> {
  const keysByKind = await loadEnabledSourceKeysByKind();
  return keysByKind.get(kind) ?? [];
}

export async function isSourceEnabled(key: string, kind: ProviderSourceKind): Promise<boolean> {
  const enabledKeys = await getEnabledSourceKeys(kind);
  return enabledKeys.includes(key);
}

export function clearProviderRegistryCache() {
  registryCache = null;
}
