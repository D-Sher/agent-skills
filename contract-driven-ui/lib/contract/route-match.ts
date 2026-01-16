import { RouteDefinition, RouteMatch } from "./types";

export function matchRoute(
  routes: RouteDefinition[],
  slug: string[]
): RouteMatch | null {
  const path = `/${slug.join("/")}`.replace(/\/$/, "") || "/";

  for (const route of routes) {
    if (!route.path.includes(":")) {
      if (route.path === path) {
        return { pageId: route.pageId, params: {} };
      }
      continue;
    }

    const parts = route.path.split("/").filter(Boolean);
    const slugParts = path.split("/").filter(Boolean);
    if (parts.length !== slugParts.length) {
      continue;
    }

    const params: Record<string, string> = {};
    let matched = true;
    for (let index = 0; index < parts.length; index += 1) {
      const part = parts[index];
      const slugPart = slugParts[index];
      if (part.startsWith(":")) {
        params[part.slice(1)] = slugPart;
      } else if (part !== slugPart) {
        matched = false;
        break;
      }
    }
    if (matched) {
      return { pageId: route.pageId, params };
    }
  }

  return null;
}
