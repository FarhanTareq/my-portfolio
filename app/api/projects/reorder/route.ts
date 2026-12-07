import { NextResponse } from "next/server";
import { apiError } from "@/lib/api-utils";
import { requireAdminSession } from "@/lib/auth";
import { isDbConfigured } from "@/lib/db";
import { reorderProjects } from "@/lib/projects";
import { reorderSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    await requireAdminSession();
    if (!isDbConfigured()) {
      return NextResponse.json({ error: "MongoDB is not configured." }, { status: 500 });
    }
    const body = await request.json().catch(() => null);
    const { ids } = reorderSchema.parse(body);
    await reorderProjects(ids);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return apiError(error);
  }
}
