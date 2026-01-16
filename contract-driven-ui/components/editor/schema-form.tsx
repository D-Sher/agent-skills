"use client";

export type JsonSchema = {
  type: "string" | "number" | "boolean" | "object" | "array";
  title?: string;
  enum?: string[];
  properties?: Record<string, JsonSchema>;
  required?: string[];
  items?: JsonSchema;
};

function defaultValueForSchema(schema: JsonSchema): unknown {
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
        ([key, value]) => [key, defaultValueForSchema(value)]
      );
      return Object.fromEntries(entries);
    }
    default:
      return null;
  }
}

export default function SchemaForm({
  schema,
  value,
  onChange,
  path = []
}: {
  schema: JsonSchema;
  value: unknown;
  onChange: (next: unknown) => void;
  path?: string[];
}) {
  const label = schema.title ?? path[path.length - 1] ?? "Field";

  if (schema.type === "object") {
    const properties = schema.properties ?? {};
    const objectValue =
      typeof value === "object" && value !== null ? (value as any) : {};
    return (
      <div className="panel">
        <div className="section-title">{label}</div>
        <div className="grid">
          {Object.entries(properties).map(([key, childSchema]) => (
            <SchemaForm
              key={key}
              schema={childSchema}
              value={objectValue[key]}
              onChange={(next) =>
                onChange({
                  ...objectValue,
                  [key]: next
                })
              }
              path={[...path, key]}
            />
          ))}
        </div>
      </div>
    );
  }

  if (schema.type === "array") {
    const itemsSchema = schema.items;
    const arrayValue = Array.isArray(value) ? value : [];
    return (
      <div className="panel">
        <div className="section-title">{label}</div>
        {itemsSchema ? (
          <div className="grid">
            {arrayValue.map((item, index) => (
              <div key={`${label}-${index}`} className="panel">
                <div className="muted">Item {index + 1}</div>
                <SchemaForm
                  schema={itemsSchema}
                  value={item}
                  onChange={(next) => {
                    const nextArray = [...arrayValue];
                    nextArray[index] = next;
                    onChange(nextArray);
                  }}
                  path={[...path, String(index)]}
                />
                <button
                  type="button"
                  onClick={() => {
                    const nextArray = arrayValue.filter(
                      (_, itemIndex) => itemIndex !== index
                    );
                    onChange(nextArray);
                  }}
                >
                  Remove item
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() => {
                const nextArray = [...arrayValue];
                nextArray.push(
                  itemsSchema ? defaultValueForSchema(itemsSchema) : null
                );
                onChange(nextArray);
              }}
            >
              Add item
            </button>
          </div>
        ) : (
          <p className="muted">Array schema missing items definition.</p>
        )}
      </div>
    );
  }

  if (schema.type === "boolean") {
    return (
      <label className="panel">
        <input
          type="checkbox"
          checked={Boolean(value)}
          onChange={(event) => onChange(event.target.checked)}
        />{" "}
        {label}
      </label>
    );
  }

  if (schema.type === "number") {
    return (
      <label className="panel">
        <div className="section-title">{label}</div>
        <input
          type="number"
          value={typeof value === "number" ? value : 0}
          onChange={(event) => onChange(Number(event.target.value))}
        />
      </label>
    );
  }

  if (schema.enum) {
    return (
      <label className="panel">
        <div className="section-title">{label}</div>
        <select
          value={typeof value === "string" ? value : schema.enum[0]}
          onChange={(event) => onChange(event.target.value)}
        >
          {schema.enum.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </label>
    );
  }

  return (
    <label className="panel">
      <div className="section-title">{label}</div>
      <input
        type="text"
        value={typeof value === "string" ? value : ""}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}
