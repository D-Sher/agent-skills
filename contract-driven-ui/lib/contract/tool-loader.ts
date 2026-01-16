import toolBrandHero from "@/contracts/tools/tool.brand.hero.json";
import toolAdminStats from "@/contracts/tools/tool.admin.stats.json";
import { ToolContract } from "./types";

const toolMap: Record<string, ToolContract> = {
  "brand.hero": toolBrandHero,
  "admin.stats": toolAdminStats
};

const toolCache = new Map<string, ToolContract>();

export function getToolContract(toolId: string): ToolContract | null {
  if (toolCache.has(toolId)) {
    return toolCache.get(toolId) ?? null;
  }
  const tool = toolMap[toolId];
  if (!tool) {
    return null;
  }
  toolCache.set(toolId, tool);
  return tool;
}

export function listTools(): ToolContract[] {
  return Object.values(toolMap);
}
