import { evalAst } from "./ast";
import type { ExecutionContext, TraceEvent, WorkflowDefinition, WorkflowNode } from "./types";

export function indexWorkflow(wf: WorkflowDefinition) {
  const nodesById = new Map<string, WorkflowNode>();
  for (const n of wf.nodes) nodesById.set(n.id, n);

  const edgesFrom = new Map<string, { always?: string; pass?: string; fail?: string }>();
  for (const e of wf.edges) {
    const cur = edgesFrom.get(e.from) ?? {};
    if (e.on === "always") cur.always = e.to;
    if (e.on === "pass") cur.pass = e.to;
    if (e.on === "fail") cur.fail = e.to;
    edgesFrom.set(e.from, cur);
  }

  return { nodesById, edgesFrom };
}

export function computeDerived(
  ctx: ExecutionContext,
  derivedDefs: any[] | undefined,
  trace: TraceEvent[],
) {
  const list = Array.isArray(derivedDefs) ? derivedDefs : [];

  for (const d of list) {
    const value = evalAst(d.expressionAst, ctx);
    ctx.derived[d.key] = value;
    trace.push({ type: "DERIVED_COMPUTED", key: d.key, value });
  }
}

export function evalRuleNode(
  ctx: ExecutionContext,
  node: Extract<WorkflowNode, { type: "rule" }>,
  trace: TraceEvent[],
) {
  const results = node.rules.map((r) => {
    const ok = Boolean(evalAst(r.whenAst, ctx));
    trace.push({ type: "RULE_EVAL", ruleId: r.id, name: r.name, result: ok });
    return ok;
  });

  const pass = node.mode === "ALL" ? results.every(Boolean) : results.some(Boolean);
  return pass ? "pass" : "fail";
}
