import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";

import type { WorkflowNode } from "../../models/types";
import { makeId } from "../../utils/id";
import { FormulaBuilder } from "./FormulaBuilder";

export function ComputeNodeEditor({
  node,
  onChange,
  locked,
}: {
  node: Extract<WorkflowNode, { type: "compute" }>;
  onChange: (node: WorkflowNode) => void;
  locked: boolean;
}) {
  const [selectedKey, setSelectedKey] = useState<string>("");

  const derived = (node as any).derived ?? [];
  const selected = useMemo(
    () => derived.find((d: any) => d.key === selectedKey) ?? null,
    [derived, selectedKey]
  );

  function addDerived() {
    const key = `derived_${derived.length + 1}`;
    const next = {
      key,
      label: "New Derived",
      valueType: "number",
      expressionAst: { type: "num", value: 0 },
    };
    onChange({ ...node, derived: [...derived, next] } as any);
    setSelectedKey(key);
  }

  function deleteDerived(key: string) {
    onChange({ ...node, derived: derived.filter((d: any) => d.key !== key) } as any);
    if (selectedKey === key) setSelectedKey("");
  }

  function updateDerived(nextItem: any) {
    onChange(
      {
        ...node,
        derived: derived.map((d: any) => (d.key === nextItem.key ? nextItem : d)),
      } as any
    );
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
            <div className="font-medium text-sm">Derived Fields</div>
            <Button size="sm" variant="outline" onClick={addDerived} disabled={locked}>
              + Add
            </Button>
          </div>

          <div className="space-y-2">
            {derived.map((d: any) => (
              <div
                key={d.key}
                className={`border rounded-md p-2 cursor-pointer ${
                  selectedKey === d.key ? "bg-muted" : ""
                }`}
                onClick={() => setSelectedKey(d.key)}
              >
                <div className="flex items-center justify-between">
                  <div className="min-w-0">
                    <div className="text-sm font-medium truncate">{d.label ?? d.key}</div>
                    <div className="text-xs text-muted-foreground">{d.key}</div>
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    disabled={locked}
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteDerived(d.key);
                    }}
                  >
                    Delete
                  </Button>
                </div>
              </div>
            ))}
            {derived.length === 0 && (
              <div className="text-sm text-muted-foreground">No derived fields yet.</div>
            )}
          </div>
        </Card>

        <Card className="p-3 space-y-3">
          <div className="font-medium text-sm">Derived Editor</div>
          {!selected ? (
            <div className="text-sm text-muted-foreground">Select a derived field to edit.</div>
          ) : (
            <>
              <div className="space-y-2">
                <Label>Key</Label>
                <Input value={selected.key} disabled />
              </div>

              <div className="space-y-2">
                <Label>Label</Label>
                <Input
                  value={selected.label ?? ""}
                  onChange={(e) => updateDerived({ ...selected, label: e.target.value })}
                  disabled={locked}
                />
              </div>

              <div className="space-y-2">
                <Label>Formula</Label>
                <FormulaBuilder
                  locked={locked}
                  value={selected.expressionAst}
                  onChange={(ast) => updateDerived({ ...selected, expressionAst: ast })}
                />
              </div>
            </>
          )}
        </Card>
      </div>
    </div>
  );
}
