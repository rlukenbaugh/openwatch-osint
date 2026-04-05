import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import { mapProviderSourceRow } from "@/lib/db/serializers";
import { clearProviderRegistryCache } from "@/lib/services/providerRegistry";

const updateSourceSchema = z.object({
  name: z.string().min(1).optional(),
  enabled: z.boolean().optional(),
  isDefault: z.boolean().optional(),
  coverageRegion: z.string().trim().nullable().optional(),
  coverageCountry: z.string().trim().nullable().optional(),
  requiresApiKey: z.boolean().optional(),
  description: z.string().trim().nullable().optional(),
  config: z.record(z.string(), z.unknown()).optional()
});

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const json = await request.json();
    const parsed = updateSourceSchema.safeParse(json);

    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
    }

    const body = parsed.data;
    const row = await prisma.providerSource.update({
      where: { id },
      data: {
        ...(body.name !== undefined ? { name: body.name } : {}),
        ...(body.enabled !== undefined ? { enabled: body.enabled } : {}),
        ...(body.isDefault !== undefined ? { isDefault: body.isDefault } : {}),
        ...(body.coverageRegion !== undefined ? { coverageRegion: body.coverageRegion || null } : {}),
        ...(body.coverageCountry !== undefined ? { coverageCountry: body.coverageCountry || null } : {}),
        ...(body.requiresApiKey !== undefined ? { requiresApiKey: body.requiresApiKey } : {}),
        ...(body.description !== undefined ? { description: body.description || null } : {}),
        ...(body.config !== undefined ? { configJson: JSON.stringify(body.config) } : {})
      },
      include: {
        runs: {
          orderBy: { startedAt: "desc" },
          take: 1
        }
      }
    });

    clearProviderRegistryCache();

    return NextResponse.json({
      source: mapProviderSourceRow(row)
    });
  } catch (error) {
    return NextResponse.json(
      {
        error: "Failed to update source",
        details: error instanceof Error ? error.message : "Unknown error"
      },
      { status: 500 }
    );
  }
}
