import { ProjectForm } from "@/components/admin/ProjectForm";

export const dynamic = "force-dynamic";

export default function NewProjectPage() {
  const uploadsEnabled = Boolean((process.env.UPLOADTHING_TOKEN ?? "").trim());
  return <ProjectForm mode="create" uploadsEnabled={uploadsEnabled} />;
}
