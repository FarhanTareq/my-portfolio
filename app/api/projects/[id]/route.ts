import { NextResponse } from "next/server";
import { apiError } from "@/lib/api-utils";
import { requireAdminSession } from "@/lib/auth";
import { isDbConfigured } from "@/lib/db";
import { deleteProject, getProjectById, updateProject } from "@/lib/projects";
import { utapi } from "@/lib/uploadthing-server";
import { projectDraftSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Params) {
  try {
    const { id } = await params;
    const project = await getProjectById(id);
    if (!project) return NextResponse.json({ error: "Project not found" }, { status: 404 });
    return NextResponse.json({ project });
  } catch (error) {
    return apiError(error);
  }
}

export async function PATCH(request: Request, { params }: Params) {
  try {
    await requireAdminSession();
    if (!isDbConfigured()) {
      return NextResponse.json({ error: "MongoDB is not configured." }, { status: 500 });
    }
    const { id } = await params;
    const body = await request.json().catch(() => null);
    const draft = projectDraftSchema.parse(body);
    const project = await updateProject(id, draft);
    if (!project) return NextResponse.json({ error: "Project not found" }, { status: 404 });
    return NextResponse.json({ project });
  } catch (error) {
    return apiError(error);
  }
}

export async function DELETE(_request: Request, { params }: Params) {
  try {
    await requireAdminSession();
    if (!isDbConfigured()) {
      return NextResponse.json({ error: "MongoDB is not configured." }, { status: 500 });
    }
    const { id } = await params;
    const existing = await getProjectById(id);
    const removed = await deleteProject(id);
    if (!removed) return NextResponse.json({ error: "Project not found" }, { status: 404 });

    const keys = (existing?.images ?? [])
      .map((image) => image.key)
      .filter((key): key is string => Boolean(key));
    if (keys.length) {
      try {
        await utapi.deleteFiles(keys);
      } catch (error) {
        console.error("Could not delete UploadThing files:", error);
      }
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    return apiError(error);
  }
}
