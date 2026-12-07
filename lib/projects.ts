import { ObjectId } from "mongodb";
import { getDb, isDbConfigured } from "./db";
import { DEFAULT_PROJECTS } from "./project-defaults";
import type { Project, ProjectInput, ProjectRecord } from "./types";

const COLLECTION = "projects";

export type ProjectDraft = Omit<ProjectInput, "order"> & { order?: number };

function withDefaults(input: ProjectInput): ProjectInput {
  return {
    ...input,
    description: input.description ?? "",
    url: input.url ?? "",
    ctaLabel: input.ctaLabel ?? "Visit live website",
    layout: input.layout ?? "default",
    theme: input.theme ?? "default",
    animation: input.animation ?? "auto",
    images: (input.images ?? []).map((image) => ({ ...image, alt: image.alt ?? "" })),
    tags: input.tags ?? [],
    stats: input.stats ?? [],
    featured: input.featured ?? false,
    published: input.published ?? true,
  };
}

export function serializeProject(record: ProjectRecord & { _id?: ObjectId | string }): Project {
  const number = String((record.order ?? 0) + 1).padStart(2, "0");
  const { _id, ...rest } = record;
  return {
    ...withDefaults(rest as ProjectInput),
    id: _id ? String(_id) : record.slug,
    number,
  };
}

export function defaultProjects(): Project[] {
  return DEFAULT_PROJECTS.map((project) => serializeProject({
    ...project,
    number: String(project.order + 1).padStart(2, "0"),
    createdAt: new Date(0),
    updatedAt: new Date(0),
  }));
}

export async function getProjects({ includeUnpublished = false } = {}): Promise<Project[]> {
  if (!isDbConfigured()) return defaultProjects();

  try {
    const db = await getDb();
    const filter = includeUnpublished ? {} : { published: { $ne: false } };
    const records = await db
      .collection<ProjectRecord>(COLLECTION)
      .find(filter)
      .sort({ order: 1, createdAt: 1 })
      .toArray();

    if (!records.length) return includeUnpublished ? defaultProjects() : defaultProjects();
    return records.map((record) => serializeProject(record));
  } catch (error) {
    console.error("getProjects failed, using built-in projects:", error);
    return defaultProjects();
  }
}

function toObjectId(id: string) {
  return ObjectId.isValid(id) ? new ObjectId(id) : null;
}

export async function getProjectById(id: string): Promise<Project | null> {
  if (!isDbConfigured()) {
    return defaultProjects().find((project) => project.id === id) ?? null;
  }
  const objectId = toObjectId(id);
  if (!objectId) return null;
  const db = await getDb();
  const record = await db.collection<ProjectRecord>(COLLECTION).findOne({ _id: objectId });
  return record ? serializeProject(record) : null;
}

export async function getProjectBySlug(slug: string): Promise<Project | null> {
  if (!isDbConfigured()) {
    return defaultProjects().find((project) => project.slug === slug) ?? null;
  }
  const db = await getDb();
  const record = await db.collection<ProjectRecord>(COLLECTION).findOne({ slug });
  return record ? serializeProject(record) : null;
}

async function resolveOrder(db: Awaited<ReturnType<typeof getDb>>, order?: number) {
  if (typeof order === "number") return order;
  const last = await db.collection<ProjectRecord>(COLLECTION).findOne({}, { sort: { order: -1 } });
  return last ? (last.order ?? 0) + 1 : 0;
}

export async function createProject(draft: ProjectDraft): Promise<Project> {
  const db = await getDb();
  const now = new Date();
  const order = await resolveOrder(db, draft.order);
  const input = withDefaults({ ...draft, order });
  const record: ProjectRecord = {
    ...input,
    number: String(order + 1).padStart(2, "0"),
    createdAt: now,
    updatedAt: now,
  };
  const result = await db.collection<ProjectRecord>(COLLECTION).insertOne(record);
  return serializeProject({ ...record, _id: result.insertedId });
}

export async function updateProject(id: string, draft: ProjectDraft): Promise<Project | null> {
  const objectId = toObjectId(id);
  if (!objectId) return null;
  const db = await getDb();
  const existing = await db.collection<ProjectRecord>(COLLECTION).findOne({ _id: objectId });
  if (!existing) return null;
  const order = draft.order ?? existing.order ?? 0;
  const input = withDefaults({ ...draft, order });
  const record: ProjectRecord = {
    ...input,
    number: String(order + 1).padStart(2, "0"),
    createdAt: existing.createdAt ?? new Date(),
    updatedAt: new Date(),
  };
  await db.collection<ProjectRecord>(COLLECTION).updateOne(
    { _id: objectId },
    { $set: record },
  );
  return serializeProject({ ...record, _id: objectId });
}

export async function deleteProject(id: string): Promise<boolean> {
  const objectId = toObjectId(id);
  if (!objectId) return false;
  const db = await getDb();
  const result = await db.collection<ProjectRecord>(COLLECTION).deleteOne({ _id: objectId });
  return result.deletedCount === 1;
}

export async function reorderProjects(orderedIds: string[]): Promise<void> {
  const db = await getDb();
  const collection = db.collection<ProjectRecord>(COLLECTION);
  await Promise.all(
    orderedIds.map(async (id, index) => {
      const objectId = toObjectId(id);
      if (!objectId) return;
      await collection.updateOne(
        { _id: objectId },
        { $set: { order: index, number: String(index + 1).padStart(2, "0"), updatedAt: new Date() } },
      );
    }),
  );
}

/** Insert the built-in projects once, without overwriting later edits. */
export async function seedDefaultProjects(): Promise<{ inserted: number; skipped: number }> {
  const db = await getDb();
  const collection = db.collection<ProjectRecord>(COLLECTION);
  await collection.createIndex({ slug: 1 }, { unique: true });
  let inserted = 0;
  let skipped = 0;
  const now = new Date();
  for (const project of DEFAULT_PROJECTS) {
    const input = withDefaults(project);
    const result = await collection.updateOne(
      { slug: input.slug },
      {
        $setOnInsert: {
          ...input,
          number: String(input.order + 1).padStart(2, "0"),
          createdAt: now,
          updatedAt: now,
        },
      },
      { upsert: true },
    );
    if (result.upsertedCount) inserted += 1;
    else skipped += 1;
  }
  return { inserted, skipped };
}
