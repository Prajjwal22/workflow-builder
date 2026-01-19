import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";

import type { WorkflowNode } from "../../models/types";
import { ConditionBuilder } from "./ConditionBuilder";

export function RuleNodeEditor({
  node,
  onChange,
  locked,
}: {
  node: Extract<WorkflowNode, { type: "rule" }>;
  onChange: (node: WorkflowNode) => void;
  locked: boolean;
}) {
  const [selectedId, setSelectedId] = useState<string>("");

  const rules = (node as any).rules ?? [];
  const selected = useMemo(
    () => rules.find((r: any) => r.id === selectedId) ?? null,
    [rules, selectedId]
  );

  function addRule() {
    const id = `rule_${rules.length + 1}`;
    const next = {
      id,
      name: "New Rule",
      whenAst: { type: "bool", value: true },
    };
    onChange({ ...node, rules: [...rules, next] } as any);
    setSelectedId(id);
  }

  function deleteRule(id: string) {
    onChange({ ...node, rules: rules.filter((r: any) => r.id !== id) } as any);
    if (selectedId === id) setSelectedId("");
  }

  function updateRule(nextRule: any) {
    onChange(
      { ...node, rules: rules.map((r: any) => (r.id === nextRule.id ? nextRule : r)) } as any
    );
  }

  const variablePaths = [
    // For now we let user reference common runtime paths.
    // (Later we’ll generate these from workflow input/derived lists.)
    "inputs.gross_income",
    "inputs.deductions",
    "inputs.filing_status",
    "derived.taxable_income",
    "derived.current_ratio",
    "derived.__lastRuleOutcome",
  ];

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

      <div className="flex items-center gap-3">
        <Label>Mode</Label>
        <select
          className="border rounded-md h-10 px-3 bg-background"
          value={(node as any).mode ?? "ALL"}
          onChange={(e) => onChange({ ...node, mode: e.target.value as any } as any)}
          disabled={locked}
        >
          <option value="ALL">ALL rules must pass</option>
          <option value="ANY">ANY rule can pass</option>
        </select>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Card className="p-3 space-y-2">
          <div className="flex items-center justify-between">
            <div className="font-medium text-sm">Rules</div>
            <Button size="sm" variant="outline" onClick={addRule} disabled={locked}>
              + Add
            </Button>
          </div>

          <div className="space-y-2">
            {rules.map((r: any) => (
              <div
                key={r.id}
                className={`border rounded-md p-2 cursor-pointer ${
                  selectedId === r.id ? "bg-muted" : ""
                }`}
                onClick={() => setSelectedId(r.id)}
              >
                <div className="flex items-center justify-between">
                  <div className="min-w-0">
                    <div className="text-sm font-medium truncate">{r.name}</div>
                    <div className="text-xs text-muted-foreground">{r.id}</div>
                  </div>

                  <Button
                    size="sm"
                    variant="ghost"
                    disabled={locked}
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteRule(r.id);
                    }}
                  >
                    Delete
                  </Button>
                </div>
              </div>
            ))}
            {rules.length === 0 && (
              <div className="text-sm text-muted-foreground">No rules yet.</div>
            )}
          </div>
        </Card>

        <Card className="p-3 space-y-3">
          <div className="font-medium text-sm">Rule Editor</div>

          {!selected ? (
            <div className="text-sm text-muted-foreground">Select a rule to edit.</div>
          ) : (
            <>
              <div className="space-y-2">
                <Label>Name</Label>
                <Input
                  value={selected.name}
                  onChange={(e) => updateRule({ ...selected, name: e.target.value })}
                  disabled={locked}
                />
              </div>

              <div className="space-y-2">
                <Label>Condition</Label>
                <ConditionBuilder
                  locked={locked}
                  value={selected.whenAst}
                  onChange={(ast) => updateRule({ ...selected, whenAst: ast })}
                  variablePaths={variablePaths}
                />
              </div>
            </>
          )}
        </Card>
      </div>
    </div>
  );
}
