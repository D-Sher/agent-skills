import dynamic from "next/dynamic";
import { ComponentType, createElement } from "react";

const registry: Record<string, ComponentType<any>> = {
  "brand.hero": dynamic(() => import("@/components/tools/brand/hero"), {
    ssr: false,
    loading: () => createElement("div", { className: "muted" }, "Loading hero...")
  }),
  "admin.stats": dynamic(() => import("@/components/tools/admin/stats"), {
    ssr: false,
    loading: () => createElement("div", { className: "muted" }, "Loading stats...")
  })
};

export function getToolComponent(toolId: string) {
  return registry[toolId] ?? null;
}
