import { NextRequest, NextResponse } from "next/server";
import type { Prisma, ProviderSourceKind } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { mapProviderSourceRow } from "@/lib/db/serializers";

function parseEnabledFilter(value: string | null): boolean | undefined {
  if (value === "1" || value?.toLowerCase() === "true") return true;
  if (value === "0" || value?.toLowerCase() === "false") return false;
  return undefined;
}

export async function GET(request: NextRequest) {
  try {
    const params = request.nextUrl.searchParams;
    const kind = params.get("kind");
    const category = params.get("category");
    const enabled = parseEnabledFilter(params.get("enabled"));
    const query = params.get("query")?.trim();
    const validKinds: ProviderSourceKind[] = ["EVENT", "WEBCAM", "TOOL", "LINK"];
    const parsedKind = validKinds.includes(kind as ProviderSourceKind) ? (kind as ProviderSourceKind) : undefined;

    const where: Prisma.ProviderSourceWhereInput = {
      ...(parsedKind ? { kind: parsedKind } : {}),
      ...(category ? { category } : {}),
      ...(enabled !== undefined ? { enabled } : {}),
      ...(query
        ? {
            OR: [
              { key: { contains: query } },
              { name: { contains: query } },
              { description: { contains: query } },
              { coverageRegion: { contains: query } },
              { coverageCountry: { contains: query } }
            ]
          }
        : {})
    };

    const rows = await prisma.providerSource.findMany({
      where,
      include: {
        runs: {
          orderBy: { startedAt: "desc" },
          take: 1
        }
      },
      orderBy: [{ kind: "asc" }, { category: "asc" }, { name: "asc" }]
    });

    return NextResponse.json({
      sources: rows.map(mapProviderSourceRow),
      total: rows.length
    });
  } catch (error) {
    return NextResponse.json(
      {
        error: "Failed to load sources",
        details: error instanceof Error ? error.message : "Unknown error"
      },
      { status: 500 }
    );
  }
}
