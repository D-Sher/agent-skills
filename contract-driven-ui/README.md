# Contract-Driven UI MVP (Next.js 14 App Router)

This project demonstrates a Contract-Driven UI runtime with a Human-friendly Engine Editor. It uses Next.js 14+, React, TypeScript, and Ajv for runtime validation. Contracts live in `contracts/` and runtime overrides are stored in `localStorage`.

## Quick Start

```bash
npm install
npm run dev
```

Open:
- `http://localhost:3000/customer-a`
- `http://localhost:3000/customer-a/admin`
- `http://localhost:3000/editor`

## Architecture

**Data flow**

Request → `app/[siteId]/[[...slug]]` → load base site contract → apply runtime override (client) → route resolve → `PageRenderer` → `ToolWidget` (visibility + permission + schema validation) → registry dynamic import → render.

**Editor flow**

Editor changes → override store (localStorage) → live preview re-render via the same runtime engine.

## Contracts

- `contracts/sites/` holds site contracts. `site.customer-a.json` includes routes and pages.
- `contracts/tools/` holds tool contracts for `brand.hero` and `admin.stats`.
- Site contracts only reference `toolId` and never duplicate schemas.

## Runtime Engine

- `components/contract/page-renderer.tsx` renders pages, sections, widgets.
- `components/contract/tool-widget.tsx` validates props + checks permissions + handles missing tools.
- `components/contract/tool-component-registry.ts` is the only place that registers tool components via dynamic import.
- `components/contract/diagnostics-panel.tsx` shows route / validation / missing tool errors.

## Human-friendly Engine Editor

The editor at `/editor` lets you:
- Select a site and page.
- CRUD widgets.
- Reorder widgets via real drag-and-drop (react-dnd).
- Edit widget props via schema-generated forms (recursive object/array support).
- Switch role (guest/admin).
- Export/Import override JSON.
- View diagnostics and live preview.

## v1 Upgrade Summary (Patch/Diff)

**Files added/modified**

- Added Next.js app scaffolding and runtime engine under `contract-driven-ui/`.
- Added `contracts/` for site/tool contracts.
- Added editor components with react-dnd drag-and-drop and recursive schema-form.

**react-dnd implementation**

- `components/editor/engine-editor.tsx` implements drag + drop reordering with `useDrag`, `useDrop`, and `DndProvider` (HTML5Backend).

**Schema-form recursion**

- `components/editor/schema-form.tsx` supports nested `object` and `array` schema types recursively, generating forms based on JSON schema and allowing add/remove for array items.
