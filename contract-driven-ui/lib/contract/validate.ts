import Ajv, { ErrorObject } from "ajv";
import { z } from "zod";
import { SiteContract, ToolContract, WidgetContract } from "./types";

const siteSchema = z.object({
  siteId: z.string(),
  routes: z
    .array(
      z.object({
        path: z.string(),
        pageId: z.string()
      })
    )
    .min(1),
  pages: z.record(
    z.object({
      title: z.string(),
      sections: z.array(
        z.object({
          id: z.string(),
          widgets: z.array(
            z.object({
              id: z.string(),
              toolId: z.string(),
              props: z.record(z.unknown()),
              visibility: z
                .object({
                  roleIn: z.array(z.string()).optional()
                })
                .optional()
            })
          )
        })
      )
    })
  )
});

const ajv = new Ajv({ allErrors: true, strict: false });
const compiledSchemas = new Map<string, ReturnType<typeof ajv.compile>>();

export function validateSite(site: SiteContract) {
  const result = siteSchema.safeParse(site);
  return {
    success: result.success,
    errors: result.success ? [] : result.error.errors
  };
}

export function validateWidgetProps(tool: ToolContract, widget: WidgetContract) {
  if (!compiledSchemas.has(tool.toolId)) {
    compiledSchemas.set(tool.toolId, ajv.compile(tool.schema));
  }
  const validator = compiledSchemas.get(tool.toolId);
  if (!validator) {
    return { success: false, errors: [] };
  }
  const valid = validator(widget.props);
  return {
    success: Boolean(valid),
    errors: (validator.errors ?? []) as ErrorObject[]
  };
}
