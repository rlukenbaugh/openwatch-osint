import { prisma } from "@/lib/db/prisma";

type CompleteProviderRunInput = {
  key: string;
  status: "SUCCESS" | "ERROR";
  startedAt: Date;
  finishedAt?: Date;
  itemCount?: number | null;
  errorMessage?: string | null;
  usedFallback?: boolean;
  metadata?: Record<string, unknown>;
};

function safeJsonStringify(value: Record<string, unknown> | undefined) {
  return JSON.stringify(value ?? {});
}

export async function recordProviderRun(input: CompleteProviderRunInput) {
  const source = await prisma.providerSource.findUnique({
    where: { key: input.key },
    select: { id: true }
  });

  if (!source) {
    return;
  }

  const finishedAt = input.finishedAt ?? new Date();
  const durationMs = Math.max(0, finishedAt.getTime() - input.startedAt.getTime());

  await prisma.providerRun.create({
    data: {
      sourceId: source.id,
      status: input.status,
      startedAt: input.startedAt,
      finishedAt,
      durationMs,
      itemCount: input.itemCount ?? null,
      errorMessage: input.errorMessage ?? null,
      usedFallback: input.usedFallback ?? false,
      metadataJson: safeJsonStringify(input.metadata)
    }
  });
}
