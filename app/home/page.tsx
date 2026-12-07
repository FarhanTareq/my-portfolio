import { PortfolioView } from "@/components/site/PortfolioView";

export const dynamic = "force-dynamic";

export default function HomeRoute() {
  return <PortfolioView focus="home" />;
}
