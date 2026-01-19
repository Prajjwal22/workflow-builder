import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";

import type { Edge, WorkflowNode, AstNode } from "../../models/types";
import { ConditionBuilder } from "./ConditionBuilder";

export function EdgeEditor({
  fromNodeId,
  nodes,
  edges,
  onChange,
  locked,
}: {
  fromNodeId: string;
  nodes: WorkflowNode[];
  edges: Edge[];
  onChange: (edges: Edge[]) => void;
  locked: boolean;
}) {
  const outgoing = useMemo(
    () => edges.filter((e) => e.from === fromNodeId).sort((a, b) => (a.priority ?? 999) - (b.priority ?? 999)),
    [edges, fromNodeId]
  );

  const [to, setTo] = useState<string>(nodes[0]?.id ?? "");
  const [label, setLabel] = useState<string>("");
  const [priority, setPriority] = useState<number>(1);
  const [isDefault, setIsDefault] = useState<boolean>(false);
  const [conditionAst, setConditionAst] = useState<AstNode | null>(null);

  const variablePaths = [
    "inputs.filing_status",
    "inputs.gross_income",
    "inputs.deductions",
    "derived.taxable_income",
    "derived.current_ratio",
    "derived.__lastRuleOutcome",
  ];

  function addEdge() {
    if (!to) return;
    const next: Edge = {
      from: fromNodeId,
      to,
      label: label || undefined,
      priority: priority ?? 999,
      isDefault: isDefault || undefined,
      conditionAst: isDefault ? null : conditionAst ?? null,
    };
    onChange([...edges, next]);
    setLabel("");
    setPriority((p) => p + 1);
    setIsDefault(false);
    setConditionAst(null);
  }

  function updateEdge(idx: number, nextEdge: Edge) {
    const next = edges.map((e, i) => (i === idx ? nextEdge : e));
    onChange(next);
  }

  function deleteEdge(idx: number) {
    onChange(edges.filter((_, i) => i !== idx));
  }

  return (
    <div className="space-y-4">
      <Card className="p-3 space-y-3">
        <div className="font-medium text-sm">Add Transition</div>

        <div className="space-y-2">
          <Label>To Node</Label>
          <select
            className="border rounded-md h-10 px-3 bg-background w-full"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            disabled={locked}
          >
            {nodes
              .filter((n) => n.id !== fromNodeId)
              .map((n) => (
                <option key={n.id} value={n.id}>
                  {n.title ?? n.id} ({n.type})
                </option>
              ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2">
            <Label>Priority</Label>
            <Input
              type="number"
              value={priority}
              onChange={(e) => setPriority(Number(e.target.value))}
              disabled={locked}
            />
          </div>
          <div className="space-y-2">
            <Label>Label</Label>
            <Input value={label} onChange={(e) => setLabel(e.target.value)} disabled={locked} />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={isDefault}
            onChange={(e) => setIsDefault(e.target.checked)}
            disabled={locked}
          />
          <Label>Default fallback (else)</Label>
        </div>

        {!isDefault && (
          <div className="space-y-2">
            <Label>Condition</Label>
            <ConditionBuilder
              locked={locked}
              value={conditionAst}
              onChange={setConditionAst}
              variablePaths={variablePaths}
            />
          </div>
        )}

        <Button onClick={addEdge} disabled={locked}>
          Add Transition
        </Button>
      </Card>

      <div className="space-y-2">
        <div className="font-medium text-sm">Outgoing Transitions</div>

        {outgoing.length === 0 && (
          <div className="text-sm text-muted-foreground">No transitions from this node yet.</div>
        )}

        {outgoing.map((e, idx) => {
          // Need actual index in original edges array for update/delete
          const originalIdx = edges.findIndex(
            (x) =>
              x.from === e.from &&
              x.to === e.to &&
              (x.priority ?? 999) === (e.priority ?? 999) &&
              (x.label ?? "") === (e.label ?? "")
          );

          return (
            <Card key={`${e.from}-${e.to}-${idx}`} className="p-3 space-y-2">
              <div className="flex items-center justify-between">
                <div className="text-sm">
                  <b>{e.label ?? "Transition"}</b> → <span className="text-muted-foreground">{e.to}</span>
                </div>
                <Button size="sm" variant="ghost" disabled={locked} onClick={() => deleteEdge(originalIdx)}>
                  Delete
                </Button>
              </div>

              <div className="text-xs text-muted-foreground">
                Priority: {e.priority ?? 999} • Default: {e.isDefault ? "Yes" : "No"}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
