import { NextResponse } from "next/server";
import { apiError } from "@/lib/api-utils";
import { getAdminSession, requireAdminSession } from "@/lib/auth";
import { isDbConfigured } from "@/lib/db";
import { createProject, getProjects } from "@/lib/projects";
import { projectDraftSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const wantsAll = url.searchParams.get("all") === "1";
    const session = wantsAll ? await getAdminSession() : null;
    const projects = await getProjects({ includeUnpublished: Boolean(session) });
    return NextResponse.json({ projects });
  } catch (error) {
    return apiError(error);
  }
}

export async function POST(request: Request) {
  try {
    await requireAdminSession();
    if (!isDbConfigured()) {
      return NextResponse.json({ error: "MongoDB is not configured." }, { status: 500 });
    }
    const body = await request.json().catch(() => null);
    const draft = projectDraftSchema.parse(body);
    const project = await createProject(draft);
    return NextResponse.json({ project }, { status: 201 });
  } catch (error) {
    return apiError(error);
  }
}
