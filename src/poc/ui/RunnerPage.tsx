import { useMemo, useState } from "react";
import type {
  ParameterDefinition,
  WorkflowNode,
  ExecutionContext,
  TraceEvent,
} from "../models/types";
import { SAMPLE_WORKFLOW, SAMPLE_WORKFLOW_NO_FILE } from "../data/sampleWorkflow";
import { indexWorkflow, computeDerived, evalRuleNode } from "../models/engine";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { FileUploadAndMap } from "./FileUploadAndMap";
import { TracePanel } from "./TracePanel";

/* ---------------------------
   Dynamic Form Renderer
---------------------------- */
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
                  onChange(p.key, payload.fileId); // store fileId
                  onFileParsed(p.key, payload); // store parsed JSON
                }}
              />
            </div>
          );
        }

        const inputType =
          p.type === "number" || p.type === "currency" || p.type === "percent" ? "number" : "text";

        return (
          <div key={p.key} className="space-y-2">
            <Label>
              {p.label} {p.required ? "*" : ""}
            </Label>
            <Input
              type={inputType}
              value={v ?? ""}
              placeholder={p.placeholder}
              onChange={(e) => {
                const raw = e.target.value;
                if (inputType === "number") {
                  onChange(p.key, raw === "" ? null : Number(raw));
                } else {
                  onChange(p.key, raw);
                }
              }}
            />
          </div>
        );
      })}
    </div>
  );
}

/* ---------------------------
   Runner Page
---------------------------- */
export default function RunnerPage() {
  const workflow = SAMPLE_WORKFLOW_NO_FILE;
  const { nodesById, edgesFrom } = useMemo(() => indexWorkflow(workflow), [workflow]);

  const [currentNodeId, setCurrentNodeId] = useState(workflow.entryNodeId);

  const [ctx, setCtx] = useState<ExecutionContext>({
    inputs: {},
    derived: {},
    files: {},
  });

  const [trace, setTrace] = useState<TraceEvent[]>([
    { type: "NAVIGATE", to: workflow.entryNodeId },
  ]);

  const node = nodesById.get(currentNodeId) as WorkflowNode;

  function goNext(result: "pass" | "fail" | "none") {
    const edges = edgesFrom.get(currentNodeId) ?? {};
    const next = result === "pass" ? edges.pass : result === "fail" ? edges.fail : edges.always;

    if (!next) return;

    setTrace((t) => [
      ...t,
      { type: "NODE_RESULT", nodeId: currentNodeId, result },
      { type: "NAVIGATE", from: currentNodeId, to: next },
    ]);

    setCurrentNodeId(next);
  }

  function handleNext() {
    const nextCtx: ExecutionContext = structuredClone(ctx);
    const localTrace: TraceEvent[] = [];

    if (node.type === "input") {
      for (const p of node.parameters) {
        if (p.required && nextCtx.inputs[p.key] == null) {
          alert(`Missing required field: ${p.label}`);
          return;
        }
      }
      setCtx(nextCtx);
      setTrace((t) => [...t, ...localTrace]);
      goNext("none");
      return;
    }
    if (node.type === "compute") {
      computeDerived(nextCtx, (node as any).derived ?? [], localTrace);
      setCtx(nextCtx);
      setTrace((t) => [...t, ...localTrace]);
      goNext("none");
      return;
    }
    if (node.type === "rule") {
      const outcome = evalRuleNode(nextCtx, node, localTrace);
      setCtx(nextCtx);
      setTrace((t) => [...t, ...localTrace]);
      goNext(outcome);
      return;
    }

    if (node.type === "message") {
      goNext("none");
      return;
    }
  }

  return (
    <div className="grid grid-cols-2 gap-6 p-6">
      {/* LEFT: Runner */}
      <Card className="p-6 space-y-4">
        <h2 className="text-lg font-semibold">{workflow.name}</h2>

        <p className="text-sm text-muted-foreground">
          Node: <b>{node.type}</b> — {node.title}
        </p>

        {node.type === "input" && (
          <DynamicForm
            parameters={node.parameters}
            values={ctx.inputs}
            onChange={(k, v) =>
              setCtx((c) => ({
                ...c,
                inputs: { ...c.inputs, [k]: v },
              }))
            }
            onFileParsed={(key, payload) =>
              setCtx((c) => ({
                ...c,
                files: {
                  ...c.files,
                  [key]: {
                    fileId: payload.fileId,
                    parsed: payload.parsed,
                    mapping: payload.mapping,
                  },
                },
              }))
            }
          />
        )}

        {node.type === "compute" && (
          <div className="text-sm">
            <p>Computing derived values…</p>
            <ul className="list-disc ml-5">
              {node.derived.map((d) => (
                <li key={d.key}>{d.key}</li>
              ))}
            </ul>
          </div>
        )}

        {node.type === "rule" && (
          <div className="text-sm">
            <p>Evaluating rules:</p>
            <ul className="list-disc ml-5">
              {node.rules.map((r) => (
                <li key={r.id}>{r.name}</li>
              ))}
            </ul>
          </div>
        )}

        {node.type === "message" && (
          <div className="p-4 border rounded-md">
            <p className="font-medium">{node.title}</p>
            <p className="text-sm mt-2">{node.message}</p>
          </div>
        )}

        {node.type !== "end" && <Button onClick={handleNext}>Next</Button>}

        {node.type === "end" && <p className="font-semibold">Workflow completed.</p>}
      </Card>

      {/* RIGHT: Context + Trace */}
      <TracePanel ctx={ctx} trace={trace} />
    </div>
  );
}
