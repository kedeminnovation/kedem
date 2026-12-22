import { MarketingBlogsPage } from "@/features/marketing/components/marketing-home";
import { defaultSiteContent } from "@/features/marketing/lib/site-content";

export default function BlogsPage() {
  return <MarketingBlogsPage content={defaultSiteContent} />;
}
