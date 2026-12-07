import { getProjects } from "@/lib/projects";
import { SitePortfolio } from "./SitePortfolio";

export async function PortfolioView({ focus }: { focus?: string }) {
  const projects = await getProjects();
  return <SitePortfolio projects={projects} focus={focus} />;
}
