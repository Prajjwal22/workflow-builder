import { useMemo, useState } from "react";
import { parseCsv } from "../file/parseCsv";
import { parseXlsx } from "../file/parseXlsx";
import { type ColumnMapping, type MappingTarget, applyMapping, listColumns } from "../file/mapping";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const TARGETS: { label: string; value: MappingTarget }[] = [
  { label: "assets.current_assets", value: "assets.current_assets" },
  { label: "liabilities.current_liabilities", value: "liabilities.current_liabilities" },
];

export function FileUploadAndMap({
  onParsed,
}: {
  onParsed: (payload: { fileId: string; parsed: any; mapping: ColumnMapping[] }) => void;
}) {
  const [file, setFile] = useState<File | null>(null);
  const [rows, setRows] = useState<Record<string, any>[]>([]);
  const [mappings, setMappings] = useState<ColumnMapping[]>([]);
  const [busy, setBusy] = useState(false);

  const columns = useMemo(() => listColumns(rows), [rows]);

  async function loadFile(f: File) {
    setBusy(true);
    try {
      const ext = f.name.toLowerCase().endsWith(".xlsx") ? "xlsx" : "csv";
      const parsedRows = ext === "xlsx" ? await parseXlsx(f) : await parseCsv(f);
      setRows(parsedRows);
      setMappings([]); // reset mapping on new file
    } finally {
      setBusy(false);
    }
  }

  function upsertMapping(targetPath: MappingTarget, sourceColumn: string) {
    setMappings((prev) => {
      const next = prev.filter((m) => m.targetPath !== targetPath);
      next.push({ targetPath, sourceColumn, valueType: "number", strategy: "last_non_empty" });
      return next;
    });
  }

  function handleParse() {
    if (!rows.length) return;
    // Must have mappings for both targets in POC
    const hasAssets = mappings.some((m) => m.targetPath === "assets.current_assets");
    const hasLiab = mappings.some((m) => m.targetPath === "liabilities.current_liabilities");
    if (!hasAssets || !hasLiab) {
      alert("Please map BOTH: assets.current_assets and liabilities.current_liabilities");
      return;
    }

    const parsed = applyMapping(rows, mappings);
    const fileId = `file_${Date.now()}`;
    onParsed({ fileId, parsed, mapping: mappings });
  }

  return (
    <div className="rounded-xl border p-4 space-y-4">
      <div className="font-semibold text-sm">Upload & Map Balance Sheet</div>

      <div className="space-y-2">
        <Label>Upload CSV/XLSX</Label>
        <input
          className="block w-full text-sm"
          type="file"
          accept=".csv,.xlsx"
          onChange={(e) => {
            const f = e.target.files?.[0] ?? null;
            setFile(f);
            if (f) loadFile(f);
          }}
        />
        {busy && <div className="text-xs text-muted-foreground">Parsing file…</div>}
        {file && rows.length > 0 && (
          <div className="text-xs text-muted-foreground">
            Loaded <b>{rows.length}</b> rows, <b>{columns.length}</b> columns.
          </div>
        )}
      </div>

      {rows.length > 0 && (
        <div className="space-y-3">
          {TARGETS.map((t) => (
            <div key={t.value} className="grid grid-cols-1 md:grid-cols-2 gap-3 items-end">
              <div className="text-sm">
                <div className="font-medium">Target</div>
                <div className="text-muted-foreground text-xs">{t.label}</div>
              </div>

              <div className="space-y-1">
                <Label className="text-xs">Map from column</Label>
                <Select
                  onValueChange={(col) => upsertMapping(t.value, col)}
                  value={mappings.find((m) => m.targetPath === t.value)?.sourceColumn ?? ""}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select column…" />
                  </SelectTrigger>
                  <SelectContent>
                    {columns.map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          ))}

          <Button onClick={handleParse}>Parse & Save</Button>
        </div>
      )}
    </div>
  );
}
