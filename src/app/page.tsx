import { MarketingHome } from "@/features/marketing/components/marketing-home";
import { defaultSiteContent } from "@/features/marketing/lib/site-content";

export default function Home() {
  return <MarketingHome content={defaultSiteContent} />;
}
