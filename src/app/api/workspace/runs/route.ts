import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import type { WorkspaceRunRecord } from "@/types/workspace";

export async function GET(request: NextRequest) {
  try {
    const sourceKeys = request.nextUrl.searchParams
      .get("sourceKeys")
      ?.split(",")
      .map((value) => value.trim())
      .filter(Boolean) || [];

    const where = sourceKeys.length
      ? {
          source: {
            key: { in: sourceKeys }
          }
        }
      : {};

    const rows = await prisma.providerRun.findMany({
      where,
      include: {
        source: {
          select: {
            id: true,
            key: true,
            name: true
          }
        }
      },
      orderBy: { startedAt: "desc" },
      take: 12
    });

    const runs: WorkspaceRunRecord[] = rows.map((row) => ({
      id: row.id,
      sourceId: row.source.id,
      sourceKey: row.source.key,
      sourceName: row.source.name,
      status: row.status,
      startedAt: row.startedAt.toISOString(),
      finishedAt: row.finishedAt?.toISOString() ?? null,
      durationMs: row.durationMs,
      itemCount: row.itemCount,
      errorMessage: row.errorMessage,
      usedFallback: row.usedFallback
    }));

    return NextResponse.json({ runs });
  } catch (error) {
    return NextResponse.json(
      {
        error: "Failed to load workspace runs",
        details: error instanceof Error ? error.message : "Unknown error"
      },
      { status: 500 }
    );
  }
}
