import type { WorkflowNode } from "../../models/types";
import { InputNodeEditor } from "./InputNodeEditor";
import { ComputeNodeEditor } from "./ComputeNodeEditor";
import { RuleNodeEditor } from "./RuleNodeEditor";
import { MessageNodeEditor } from "./MessageNodeEditor";

export function NodeEditor({
  node,
  onChange,
  locked,
  allNodes,
}: {
  node: WorkflowNode;
  allNodes: WorkflowNode[];
  onChange: (node: WorkflowNode) => void;
  locked: boolean;
}) {
  if (node.type === "input") {
    return <InputNodeEditor locked={locked} node={node} onChange={onChange} />;
  }
  if (node.type === "compute") {
    return <ComputeNodeEditor locked={locked} node={node} onChange={onChange} />;
  }
  if (node.type === "rule") {
    return <RuleNodeEditor locked={locked} node={node} onChange={onChange} />;
  }
  if (node.type === "message") {
    return <MessageNodeEditor locked={locked} node={node} onChange={onChange} />;
  }
  return (
    <div className="text-sm text-muted-foreground">
      No editable fields for <b>{node.type}</b> node.
    </div>
  );
}
