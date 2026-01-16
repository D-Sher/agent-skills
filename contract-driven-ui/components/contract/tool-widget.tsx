"use client";

import { useEffect, useMemo } from "react";
import { WidgetContract } from "@/lib/contract/types";
import { getToolContract } from "@/lib/contract/tool-loader";
import { validateWidgetProps } from "@/lib/contract/validate";
import { getToolComponent } from "./tool-component-registry";
import { useDiagnostics } from "./diagnostics-context";

export default function ToolWidget({
  widget,
  role,
  pageId,
  sectionId
}: {
  widget: WidgetContract;
  role: string;
  pageId: string;
  sectionId: string;
}) {
  const { addDiagnostic } = useDiagnostics();

  const tool = useMemo(() => getToolContract(widget.toolId), [widget.toolId]);
  const Component = useMemo(() => getToolComponent(widget.toolId), [widget.toolId]);

  const isVisible = widget.visibility?.roleIn
    ? widget.visibility.roleIn.includes(role)
    : true;
  const hasPermission = tool
    ? tool.permissions.allowedRoles.includes(role)
    : false;

  useEffect(() => {
    if (!tool) {
      addDiagnostic({
        id: `tool-missing-${widget.id}`,
        level: "error",
        scope: "tool",
        message: `Missing tool contract for ${widget.toolId}`
      });
      return;
    }

    if (!Component) {
      addDiagnostic({
        id: `component-missing-${widget.id}`,
        level: "error",
        scope: "tool",
        message: `Missing tool component for ${widget.toolId}`
      });
    }

    const validation = validateWidgetProps(tool, widget);
    if (!validation.success) {
      validation.errors.forEach((error, index) => {
        addDiagnostic({
          id: `props-${widget.id}-${index}`,
          level: "error",
          scope: "props",
          message: `${widget.toolId} props invalid: ${error.message ?? "Invalid"}`
        });
      });
    }
  }, [tool, widget, Component, addDiagnostic]);

  if (!tool || !Component) {
    return (
      <div className="panel">
        <div className="section-title">{widget.toolId}</div>
        <p className="error">Missing tool definition or component.</p>
      </div>
    );
  }

  if (!isVisible || !hasPermission) {
    return (
      <div className="panel">
        <div className="section-title">{widget.toolId}</div>
        <p className="muted">No access for role: {role}</p>
      </div>
    );
  }

  const validation = validateWidgetProps(tool, widget);

  if (!validation.success) {
    return (
      <div className="panel">
        <div className="section-title">{widget.toolId}</div>
        <p className="error">Invalid props for widget {widget.id}.</p>
      </div>
    );
  }

  return <Component {...widget.props} />;
}
