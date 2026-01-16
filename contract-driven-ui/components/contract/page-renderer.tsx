import { PageContract } from "@/lib/contract/types";
import ToolWidget from "./tool-widget";

export default function PageRenderer({
  pageId,
  page,
  role,
  routeParams
}: {
  pageId: string;
  page: PageContract;
  role: string;
  routeParams: Record<string, string>;
}) {
  return (
    <div className="grid">
      <div>
        <h2>{page.title}</h2>
        {Object.keys(routeParams).length > 0 ? (
          <p className="muted">Route params: {JSON.stringify(routeParams)}</p>
        ) : null}
      </div>
      {page.sections.map((section) => (
        <section key={section.id} className="panel">
          <div className="section-title">Section: {section.id}</div>
          <div className="grid">
            {section.widgets.map((widget) => (
              <ToolWidget
                key={widget.id}
                widget={widget}
                role={role}
                pageId={pageId}
                sectionId={section.id}
              />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
