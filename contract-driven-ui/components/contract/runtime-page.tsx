"use client";

import { useEffect, useMemo } from "react";
import { applyOverride, useOverrideStore } from "@/lib/contract/override-store";
import { SiteContract } from "@/lib/contract/types";
import { matchRoute } from "@/lib/contract/route-match";
import { validateSite } from "@/lib/contract/validate";
import PageRenderer from "./page-renderer";
import DiagnosticsPanel from "./diagnostics-panel";
import { DiagnosticsProvider, useDiagnostics } from "./diagnostics-context";

function RuntimeContent({
  siteId,
  slug,
  baseSite
}: {
  siteId: string;
  slug: string[];
  baseSite: SiteContract;
}) {
  const { overrides, role } = useOverrideStore();
  const { addDiagnostic, clearDiagnostics } = useDiagnostics();

  const site = useMemo(() => {
    return applyOverride(baseSite, overrides[siteId]);
  }, [baseSite, overrides, siteId]);

  const validation = useMemo(() => validateSite(site), [site]);
  const match = useMemo(() => matchRoute(site.routes, slug), [site.routes, slug]);

  useEffect(() => {
    clearDiagnostics();
    if (!validation.success) {
      validation.errors.forEach((error, index) => {
        addDiagnostic({
          id: `site-${index}`,
          level: "error",
          scope: "site",
          message: error.message
        });
      });
    }
    if (!match) {
      addDiagnostic({
        id: "route-missing",
        level: "error",
        scope: "route",
        message: `No route matches /${slug.join("/")}`
      });
    }
  }, [addDiagnostic, clearDiagnostics, match, slug, validation]);

  const page = match ? site.pages[match.pageId] : null;

  return (
    <div className="grid grid-2">
      <div className="panel">
        <div className="section-title">Runtime Preview</div>
        <p className="muted">Role: {role}</p>
        {page ? (
          <PageRenderer
            pageId={match.pageId}
            page={page}
            role={role}
            routeParams={match.params}
          />
        ) : (
          <p className="error">Route not found.</p>
        )}
      </div>
      <DiagnosticsPanel title="Diagnostics" />
    </div>
  );
}

export default function RuntimePage({
  siteId,
  slug,
  baseSite
}: {
  siteId: string;
  slug: string[];
  baseSite: SiteContract;
}) {
  return (
    <DiagnosticsProvider>
      <RuntimeContent siteId={siteId} slug={slug} baseSite={baseSite} />
    </DiagnosticsProvider>
  );
}
