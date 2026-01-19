import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";

import type { InputNode, ParameterDefinition, WorkflowNode } from "../../models/types";
import { makeId } from "../../utils/id";
import { ConditionBuilder } from "./ConditionBuilder";

const TYPES: ParameterDefinition["type"][] = [
  "string",
  "number",
  "currency",
  "percent",
  "boolean",
  "date",
  "select",
];

export function InputNodeEditor({
  node,
  onChange,
  locked,
}: {
  node: Extract<WorkflowNode, { type: "input" }>;
  onChange: (node: WorkflowNode) => void;
  locked: boolean;
}) {
  const [selectedKey, setSelectedKey] = useState<string>("");

  const selected = useMemo(
    () => node.parameters.find((p) => p.key === selectedKey) ?? null,
    [node.parameters, selectedKey],
  );

  function updateParam(next: ParameterDefinition) {
    const nextNode: InputNode = {
      ...node,
      parameters: node.parameters.map((p) => (p.key === next.key ? next : p)),
    };
    onChange(nextNode);
  }

  function addParam() {
    const key = `field_${node.parameters.length + 1}`;
    const next: ParameterDefinition = {
      key,
      label: "New Field",
      type: "string",
      required: false,
      placeholder: "",
      validations: { min: undefined, max: undefined, regex: null },
      options: null,
      visibilityAst: null,
    };
    onChange({ ...node, parameters: [...node.parameters, next] });
    setSelectedKey(key);
  }

  function deleteParam(key: string) {
    onChange({ ...node, parameters: node.parameters.filter((p) => p.key !== key) });
    if (selectedKey === key) setSelectedKey("");
  }

  function ensureOptions(p: ParameterDefinition) {
    return Array.isArray(p.options) ? p.options : [];
  }

  function addOption() {
    if (!selected) return;
    const opts = ensureOptions(selected);
    updateParam({
      ...selected,
      options: [...opts, { label: "Option", value: makeId("opt") }],
    });
  }

  function updateOption(idx: number, key: "label" | "value", val: string) {
    if (!selected) return;
    const opts = ensureOptions(selected).map((o, i) => (i === idx ? { ...o, [key]: val } : o));
    updateParam({ ...selected, options: opts });
  }

  function deleteOption(idx: number) {
    if (!selected) return;
    const opts = ensureOptions(selected).filter((_, i) => i !== idx);
    updateParam({ ...selected, options: opts.length ? opts : [] });
  }

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label>Node Title</Label>
        <Input
          value={node.title ?? ""}
          onChange={(e) => onChange({ ...node, title: e.target.value })}
          disabled={locked}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Card className="p-3 space-y-2">
          <div className="flex items-center justify-between">
            <div className="font-medium text-sm">Fields</div>
            <Button size="sm" variant="outline" onClick={addParam} disabled={locked}>
              + Add
            </Button>
          </div>

          <div className="space-y-2">
            {node.parameters.map((p) => (
              <div
                key={p.key}
                className={`border rounded-md p-2 cursor-pointer ${
                  selectedKey === p.key ? "bg-muted" : ""
                }`}
                onClick={() => setSelectedKey(p.key)}
              >
                <div className="flex items-center justify-between">
                  <div className="min-w-0">
                    <div className="text-sm font-medium truncate">{p.label}</div>
                    <div className="text-xs text-muted-foreground">
                      {p.key} • {p.type}
                    </div>
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    disabled={locked}
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteParam(p.key);
                    }}
                  >
                    Delete
                  </Button>
                </div>
              </div>
            ))}
            {node.parameters.length === 0 && (
              <div className="text-sm text-muted-foreground">No fields added yet.</div>
            )}
          </div>
        </Card>

        <Card className="p-3 space-y-3">
          <div className="font-medium text-sm">Field Editor</div>

          {!selected ? (
            <div className="text-sm text-muted-foreground">Select a field to edit.</div>
          ) : (
            <>
              <div className="space-y-2">
                <Label>Key</Label>
                <Input value={selected.key} disabled />
                <div className="text-xs text-muted-foreground">
                  (Keys are stable references used in formulas/rules.)
                </div>
              </div>

              <div className="space-y-2">
                <Label>Label</Label>
                <Input
                  value={selected.label}
                  onChange={(e) => updateParam({ ...selected, label: e.target.value })}
                  disabled={locked}
                />
              </div>

              <div className="space-y-2">
                <Label>Type</Label>

                <select
                  className="w-full border rounded-md h-10 px-3 bg-background"
                  value={selected.type}
                  onChange={(e) => {
                    const nextType = e.target.value as ParameterDefinition["type"];

                    // if switching to select, ensure options exists
                    if (nextType === "select") {
                      updateParam({
                        ...selected,
                        type: nextType,
                        options: Array.isArray(selected.options)
                          ? selected.options
                          : [
                              { label: "Single", value: "single" },
                              { label: "MFJ", value: "mfj" },
                            ],
                      });
                      return;
                    }

                    updateParam({ ...selected, type: nextType });
                  }}
                  disabled={locked}
                >
                  {TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>

                {/* Select Options (only for type=select) */}
                {selected.type === "select" && (
                  <div className="space-y-2 pt-2">
                    <div className="flex items-center justify-between">
                      <Label>Select Options</Label>
                      <Button size="sm" variant="outline" onClick={addOption} disabled={locked}>
                        + Add Option
                      </Button>
                    </div>

                    <div className="space-y-2">
                      {ensureOptions(selected).map((opt, idx) => (
                        <div
                          key={`${opt.value}-${idx}`}
                          className="grid grid-cols-12 gap-2 items-center"
                        >
                          <div className="col-span-5">
                            <Input
                              value={opt.label}
                              placeholder="Label (shown to client)"
                              onChange={(e) => updateOption(idx, "label", e.target.value)}
                              disabled={locked}
                            />
                          </div>

                          <div className="col-span-5">
                            <Input
                              value={opt.value}
                              placeholder="Value (stored in inputs)"
                              onChange={(e) => updateOption(idx, "value", e.target.value)}
                              disabled={locked}
                            />
                          </div>

                          <div className="col-span-2 flex justify-end">
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => deleteOption(idx)}
                              disabled={locked}
                            >
                              Delete
                            </Button>
                          </div>
                        </div>
                      ))}

                      {ensureOptions(selected).length === 0 && (
                        <div className="text-sm text-muted-foreground">
                          No options yet. Add at least 1 option.
                        </div>
                      )}
                    </div>

                    <div className="text-xs text-muted-foreground">
                      Tip: <b>label</b> is what client sees, <b>value</b> is what rules use (inputs.
                      {selected.key}).
                    </div>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={Boolean(selected.required)}
                  onChange={(e) => updateParam({ ...selected, required: e.target.checked })}
                  disabled={locked}
                />
                <Label>Required</Label>
              </div>

              <div className="space-y-2">
                <Label>Placeholder</Label>
                <Input
                  value={selected.placeholder ?? ""}
                  onChange={(e) => updateParam({ ...selected, placeholder: e.target.value })}
                  disabled={locked}
                />
              </div>

              {/* Visibility Rule */}
              <div className="space-y-2">
                <Label>Visibility Rule (optional)</Label>
                <div className="text-xs text-muted-foreground">
                  If set, this field shows only when condition is true.
                </div>

                <ConditionBuilder
                  locked={locked}
                  value={selected.visibilityAst ?? null}
                  onChange={(ast) => updateParam({ ...selected, visibilityAst: ast })}
                  // variables available = inputs.<key> for all existing fields
                  variablePaths={node.parameters.map((p) => `inputs.${p.key}`)}
                />
              </div>
            </>
          )}
        </Card>
      </div>
    </div>
  );
}
