import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { WorkflowNode } from "../../models/types";

export function MessageNodeEditor({
  node,
  onChange,
  locked,
}: {
  node: Extract<WorkflowNode, { type: "message" }>;
  onChange: (node: WorkflowNode) => void;
  locked: boolean;
}) {
  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label>Title</Label>
        <Input
          value={node.title ?? ""}
          onChange={(e) => onChange({ ...node, title: e.target.value })}
          disabled={locked}
        />
      </div>

      <div className="space-y-2">
        <Label>Severity</Label>
        <select
          className="border rounded-md h-10 px-3 bg-background"
          value={node.severity ?? "info"}
          onChange={(e) => onChange({ ...node, severity: e.target.value as any })}
          disabled={locked}
        >
          <option value="info">info</option>
          <option value="success">success</option>
          <option value="warning">warning</option>
          <option value="error">error</option>
        </select>
      </div>

      <div className="space-y-2">
        <Label>Message</Label>
        <Textarea
          value={node.message}
          onChange={(e) => onChange({ ...node, message: e.target.value })}
          disabled={locked}
        />
      </div>
    </div>
  );
}
