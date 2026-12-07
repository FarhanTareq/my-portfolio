import { notFound } from "next/navigation";
import { ProjectForm } from "@/components/admin/ProjectForm";
import { getProjectById } from "@/lib/projects";

export const dynamic = "force-dynamic";

export default async function EditProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const project = await getProjectById(id);
  if (!project) notFound();
  const uploadsEnabled = Boolean((process.env.UPLOADTHING_TOKEN ?? "").trim());
  return <ProjectForm mode="edit" initialProject={project} uploadsEnabled={uploadsEnabled} />;
}
