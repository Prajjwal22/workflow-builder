import { setByPath } from "../utils/path";

export type MappingTarget =
  | "assets.current_assets"
  | "liabilities.current_liabilities";

export type ColumnMapping = {
  sourceColumn: string;
  targetPath: MappingTarget;
  valueType: "number" | "string";
  strategy: "last_non_empty";
};

export function listColumns(rows: Record<string, any>[]) {
  const cols = new Set<string>();
  for (const row of rows) Object.keys(row || {}).forEach((k) => cols.add(k));
  return Array.from(cols);
}

function toNumberSafe(v: any) {
  const n = Number(String(v).replace(/,/g, "").trim());
  return Number.isFinite(n) ? n : null;
}

export function applyMapping(rows: Record<string, any>[], mappings: ColumnMapping[]) {
  const parsed: any = { assets: {}, liabilities: {} };

  for (const m of mappings) {
    let picked: any = null;
    for (let i = rows.length - 1; i >= 0; i--) {
      const v = rows[i]?.[m.sourceColumn];
      if (v !== undefined && v !== null && String(v).trim() !== "") {
        picked = v;
        break;
      }
    }

    const finalVal =
      m.valueType === "number" ? toNumberSafe(picked) : picked;

    setByPath(parsed, m.targetPath, finalVal);
  }

  return parsed;
}
