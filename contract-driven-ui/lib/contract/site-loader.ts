import siteCustomerA from "@/contracts/sites/site.customer-a.json";
import { SiteContract } from "./types";

const siteMap: Record<string, SiteContract> = {
  "customer-a": siteCustomerA
};

export function getSiteContract(siteId: string): SiteContract {
  const site = siteMap[siteId];
  if (!site) {
    throw new Error(`Unknown site contract: ${siteId}`);
  }
  return site;
}

export function listSites(): SiteContract[] {
  return Object.values(siteMap);
}
