import type { ParameterDefinition } from "../models/types";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { FileUploadAndMap } from "./FileUploadAndMap";

function numberOrNull(v: string) {
  if (v === "" || v == null) return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

export function DynamicForm({
  parameters,
  values,
  onChange,
  onFileParsed,
}: {
  parameters: ParameterDefinition[];
  values: Record<string, any>;
  onChange: (key: string, value: any) => void;
  onFileParsed: (key: string, payload: { fileId: string; parsed: any; mapping: any }) => void;
}) {
  return (
    <div className="space-y-4">
      {parameters.map((p) => {
        const v = values[p.key];

        if (p.type === "select") {
          return (
            <div key={p.key} className="space-y-2">
              <Label>
                {p.label} {p.required ? "*" : ""}
              </Label>
              <Select value={v ?? ""} onValueChange={(val) => onChange(p.key, val)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select…" />
                </SelectTrigger>
                <SelectContent>
                  {(p.options ?? []).map((o) => (
                    <SelectItem key={o.value} value={o.value}>
                      {o.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          );
        }

        if (p.type === "file") {
          return (
            <div key={p.key} className="space-y-2">
              <Label>
                {p.label} {p.required ? "*" : ""}
              </Label>

              <FileUploadAndMap
                onParsed={(payload) => {
                  // store fileId in inputs + store parsed under files in ctx via callback
                  onChange(p.key, payload.fileId);
                  onFileParsed(p.key, payload);
                }}
              />
            </div>
          );
        }

        const isNumeric = p.type === "number" || p.type === "currency" || p.type === "percent";

        return (
          <div key={p.key} className="space-y-2">
            <Label>
              {p.label} {p.required ? "*" : ""}
            </Label>
            <Input
              type={isNumeric ? "number" : "text"}
              placeholder={p.placeholder}
              value={v ?? ""}
              onChange={(e) =>
                onChange(p.key, isNumeric ? numberOrNull(e.target.value) : e.target.value)
              }
            />
            {p.helpText ? (
              <p className="text-xs text-muted-foreground">{p.helpText}</p>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
