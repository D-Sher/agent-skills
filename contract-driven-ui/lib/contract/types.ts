export type RouteDefinition = {
  path: string;
  pageId: string;
};

export type WidgetVisibility = {
  roleIn?: string[];
};

export type WidgetContract = {
  id: string;
  toolId: string;
  props: Record<string, unknown>;
  visibility?: WidgetVisibility;
};

export type SectionContract = {
  id: string;
  widgets: WidgetContract[];
};

export type PageContract = {
  title: string;
  sections: SectionContract[];
};

export type SiteContract = {
  siteId: string;
  routes: RouteDefinition[];
  pages: Record<string, PageContract>;
};

export type ToolContract = {
  toolId: string;
  version: string;
  schema: Record<string, unknown>;
  permissions: {
    allowedRoles: string[];
  };
  events?: string[];
};

export type DiagnosticsItem = {
  id: string;
  level: "error" | "warning" | "info";
  scope: string;
  message: string;
};

export type RouteMatch = {
  pageId: string;
  params: Record<string, string>;
};
