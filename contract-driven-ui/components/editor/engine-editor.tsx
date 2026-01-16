"use client";

import { useEffect, useMemo, useState } from "react";
import { DndProvider, useDrag, useDrop } from "react-dnd";
import { HTML5Backend } from "react-dnd-html5-backend";
import { getSiteContract, listSites } from "@/lib/contract/site-loader";
import { getToolContract, listTools } from "@/lib/contract/tool-loader";
import { applyOverride, useOverrideStore } from "@/lib/contract/override-store";
import { SiteContract, WidgetContract } from "@/lib/contract/types";
import { validateSite } from "@/lib/contract/validate";
import PageRenderer from "@/components/contract/page-renderer";
import DiagnosticsPanel from "@/components/contract/diagnostics-panel";
import { DiagnosticsProvider, useDiagnostics } from "@/components/contract/diagnostics-context";
import SchemaForm, { JsonSchema } from "./schema-form";

const ITEM_TYPE = "WIDGET";

type DragItem = {
  index: number;
};

function getDefaultValue(schema: JsonSchema): unknown {
  switch (schema.type) {
    case "string":
      return schema.enum ? schema.enum[0] ?? "" : "";
    case "number":
      return 0;
    case "boolean":
      return false;
    case "array":
      return [];
    case "object": {
      const entries = Object.entries(schema.properties ?? {}).map(
        ([key, value]) => [key, getDefaultValue(value)]
      );
      return Object.fromEntries(entries);
    }
    default:
      return null;
  }
}

function cloneSite(site: SiteContract): SiteContract {
  return structuredClone(site);
}

function WidgetRow({
  widget,
  index,
  isActive,
  onSelect,
  onRemove,
  onMove
}: {
  widget: WidgetContract;
  index: number;
  isActive: boolean;
  onSelect: () => void;
  onRemove: () => void;
  onMove: (from: number, to: number) => void;
}) {
  const [, dragRef] = useDrag({
    type: ITEM_TYPE,
    item: { index }
  });

  const [, dropRef] = useDrop({
    accept: ITEM_TYPE,
    hover: (item: DragItem) => {
      if (item.index === index) {
        return;
      }
      onMove(item.index, index);
      item.index = index;
    }
  });

  return (
    <div
      ref={(node) => {
        dragRef(node);
        dropRef(node);
      }}
      className="panel"
      style={{ border: isActive ? "2px solid #38bdf8" : "1px solid #e2e8f0" }}
    >
      <div className="section-title">{widget.toolId}</div>
      <p className="muted">Widget ID: {widget.id}</p>
      <div style={{ display: "flex", gap: 8 }}>
        <button type="button" onClick={onSelect}>
          Edit
        </button>
        <button type="button" onClick={onRemove}>
          Delete
        </button>
      </div>
    </div>
  );
}

function EditorContent() {
  const { overrides, setOverride, clearOverride, role, setRole } =
    useOverrideStore();
  const { addDiagnostic, clearDiagnostics } = useDiagnostics();

  const sites = listSites();
  const tools = listTools();

  const [selectedSiteId, setSelectedSiteId] = useState(sites[0]?.siteId ?? "");
  const baseSite = getSiteContract(selectedSiteId);
  const activeSite = applyOverride(baseSite, overrides[selectedSiteId]);

  const pageIds = useMemo(() => Object.keys(activeSite.pages), [activeSite]);
  const [selectedPageId, setSelectedPageId] = useState(pageIds[0] ?? "");
  const [selectedSectionId, setSelectedSectionId] = useState(
    activeSite.pages[selectedPageId]?.sections[0]?.id ?? ""
  );
  const [selectedWidgetId, setSelectedWidgetId] = useState<string | null>(null);

  useEffect(() => {
    setSelectedPageId(pageIds[0] ?? "");
  }, [selectedSiteId, pageIds]);

  useEffect(() => {
    setSelectedSectionId(
      activeSite.pages[selectedPageId]?.sections[0]?.id ?? ""
    );
    setSelectedWidgetId(null);
  }, [selectedPageId, activeSite]);

  useEffect(() => {
    clearDiagnostics();
    const validation = validateSite(activeSite);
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
  }, [activeSite, addDiagnostic, clearDiagnostics]);

  const selectedPage = activeSite.pages[selectedPageId];
  const selectedSection = selectedPage?.sections.find(
    (section) => section.id === selectedSectionId
  );

  const selectedWidget = selectedSection?.widgets.find(
    (widget) => widget.id === selectedWidgetId
  );

  const updateSite = (nextSite: SiteContract) => {
    setOverride(selectedSiteId, nextSite);
  };

  const moveWidget = (from: number, to: number) => {
    if (!selectedSection) {
      return;
    }
    const nextSite = cloneSite(activeSite);
    const section = nextSite.pages[selectedPageId].sections.find(
      (item) => item.id === selectedSectionId
    );
    if (!section) {
      return;
    }
    const [removed] = section.widgets.splice(from, 1);
    section.widgets.splice(to, 0, removed);
    updateSite(nextSite);
  };

  const handleAddWidget = (toolId: string) => {
    if (!selectedSection) {
      return;
    }
    const tool = getToolContract(toolId);
    if (!tool) {
      return;
    }
    const nextSite = cloneSite(activeSite);
    const section = nextSite.pages[selectedPageId].sections.find(
      (item) => item.id === selectedSectionId
    );
    if (!section) {
      return;
    }
    const schema = tool.schema as JsonSchema;
    const newWidget: WidgetContract = {
      id: `widget-${Date.now()}`,
      toolId,
      props: getDefaultValue(schema) as Record<string, unknown>
    };
    section.widgets.push(newWidget);
    updateSite(nextSite);
    setSelectedWidgetId(newWidget.id);
  };

  const handleRemoveWidget = (widgetId: string) => {
    if (!selectedSection) {
      return;
    }
    const nextSite = cloneSite(activeSite);
    const section = nextSite.pages[selectedPageId].sections.find(
      (item) => item.id === selectedSectionId
    );
    if (!section) {
      return;
    }
    section.widgets = section.widgets.filter((widget) => widget.id !== widgetId);
    updateSite(nextSite);
    if (selectedWidgetId === widgetId) {
      setSelectedWidgetId(null);
    }
  };

  const handleUpdateProps = (nextProps: unknown) => {
    if (!selectedSection || !selectedWidget) {
      return;
    }
    const nextSite = cloneSite(activeSite);
    const section = nextSite.pages[selectedPageId].sections.find(
      (item) => item.id === selectedSectionId
    );
    if (!section) {
      return;
    }
    const widget = section.widgets.find(
      (item) => item.id === selectedWidget.id
    );
    if (!widget) {
      return;
    }
    widget.props = nextProps as Record<string, unknown>;
    updateSite(nextSite);
  };

  const exportJson = overrides[selectedSiteId]
    ? JSON.stringify(overrides[selectedSiteId], null, 2)
    : "";

  const [importValue, setImportValue] = useState("");

  const handleImport = () => {
    if (!importValue.trim()) {
      return;
    }
    try {
      const parsed = JSON.parse(importValue) as SiteContract;
      const validation = validateSite(parsed);
      if (!validation.success) {
        addDiagnostic({
          id: "import-invalid",
          level: "error",
          scope: "import",
          message: "Import JSON failed validation"
        });
        return;
      }
      setOverride(selectedSiteId, parsed);
      setImportValue("");
    } catch (error) {
      addDiagnostic({
        id: "import-parse",
        level: "error",
        scope: "import",
        message: "Import JSON parse error"
      });
    }
  };

  return (
    <div className="grid grid-2">
      <div className="grid">
        <div className="panel">
          <h1>Human-friendly Engine Editor</h1>
          <div className="grid">
            <label>
              Site
              <select
                value={selectedSiteId}
                onChange={(event) => setSelectedSiteId(event.target.value)}
              >
                {sites.map((site) => (
                  <option key={site.siteId} value={site.siteId}>
                    {site.siteId}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Page
              <select
                value={selectedPageId}
                onChange={(event) => setSelectedPageId(event.target.value)}
              >
                {pageIds.map((pageId) => (
                  <option key={pageId} value={pageId}>
                    {pageId}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Section
              <select
                value={selectedSectionId}
                onChange={(event) => setSelectedSectionId(event.target.value)}
              >
                {selectedPage?.sections.map((section) => (
                  <option key={section.id} value={section.id}>
                    {section.id}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Role
              <select value={role} onChange={(event) => setRole(event.target.value)}>
                <option value="guest">guest</option>
                <option value="admin">admin</option>
              </select>
            </label>
          </div>
          <div style={{ marginTop: 16, display: "flex", gap: 8 }}>
            <button type="button" onClick={() => clearOverride(selectedSiteId)}>
              Reset Override
            </button>
          </div>
        </div>

        <div className="panel">
          <div className="section-title">Widgets (Drag to reorder)</div>
          <DndProvider backend={HTML5Backend}>
            <div className="grid">
              {selectedSection?.widgets.map((widget, index) => (
                <WidgetRow
                  key={widget.id}
                  widget={widget}
                  index={index}
                  isActive={widget.id === selectedWidgetId}
                  onSelect={() => setSelectedWidgetId(widget.id)}
                  onRemove={() => handleRemoveWidget(widget.id)}
                  onMove={moveWidget}
                />
              ))}
            </div>
          </DndProvider>
          <div style={{ marginTop: 12 }}>
            <label>
              Add widget
              <select
                defaultValue=""
                onChange={(event) => {
                  if (event.target.value) {
                    handleAddWidget(event.target.value);
                    event.target.value = "";
                  }
                }}
              >
                <option value="" disabled>
                  Select tool
                </option>
                {tools.map((tool) => (
                  <option key={tool.toolId} value={tool.toolId}>
                    {tool.toolId}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        <div className="panel">
          <div className="section-title">Widget Props</div>
          {selectedWidget ? (
            <SchemaForm
              schema={(getToolContract(selectedWidget.toolId)?.schema ?? {
                type: "object",
                properties: {}
              }) as JsonSchema}
              value={selectedWidget.props}
              onChange={handleUpdateProps}
            />
          ) : (
            <p className="muted">Select a widget to edit props.</p>
          )}
        </div>

        <div className="panel">
          <div className="section-title">Override JSON</div>
          <textarea
            rows={8}
            value={exportJson}
            readOnly
            style={{ width: "100%" }}
          />
          <div className="section-title" style={{ marginTop: 12 }}>
            Import Override JSON
          </div>
          <textarea
            rows={6}
            value={importValue}
            onChange={(event) => setImportValue(event.target.value)}
            style={{ width: "100%" }}
          />
          <button type="button" onClick={handleImport}>
            Import
          </button>
        </div>
      </div>

      <div className="grid">
        <DiagnosticsPanel title="Diagnostics" />
        <div className="panel">
          <div className="section-title">Live Preview</div>
          {selectedPage ? (
            <PageRenderer
              pageId={selectedPageId}
              page={selectedPage}
              role={role}
              routeParams={{}}
            />
          ) : (
            <p className="muted">No page selected.</p>
          )}
        </div>
      </div>
    </div>
  );
}

export default function EngineEditor() {
  return (
    <DiagnosticsProvider>
      <EditorContent />
    </DiagnosticsProvider>
  );
}
