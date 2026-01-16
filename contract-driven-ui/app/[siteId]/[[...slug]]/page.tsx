import RuntimePage from "@/components/contract/runtime-page";
import { getSiteContract } from "@/lib/contract/site-loader";

export default function SitePage({
  params
}: {
  params: { siteId: string; slug?: string[] };
}) {
  const site = getSiteContract(params.siteId);

  return (
    <RuntimePage
      siteId={params.siteId}
      slug={params.slug ?? []}
      baseSite={site}
    />
  );
}
