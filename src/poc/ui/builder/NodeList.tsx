import { Button } from "@/components/ui/button";
import type { WorkflowNode } from "../../models/types";

export function NodeList({
  nodes,
  selectedNodeId,
  onSelect,
  onDelete,
  locked,
  entryNodeId,
}: {
  nodes: WorkflowNode[];
  selectedNodeId: string;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
  locked: boolean;
  entryNodeId: string;
}) {
  return (
    <div className="space-y-2">
      {nodes.map((n) => (
        <div
          key={n.id}
          className={`flex items-center justify-between rounded-md border p-2 cursor-pointer ${
            selectedNodeId === n.id ? "bg-muted" : ""
          }`}
          onClick={() => onSelect(n.id)}
        >
          <div className="min-w-0">
            <div className="text-sm font-medium truncate">{n.title ?? n.id}</div>
            <div className="text-xs text-muted-foreground">{n.type}</div>
          </div>

          <div className="flex items-center gap-2">
            {n.id === entryNodeId && (
              <span className="text-xs text-muted-foreground">Entry</span>
            )}
            <Button
              size="sm"
              variant="ghost"
              disabled={locked || n.id === entryNodeId}
              onClick={(e) => {
                e.stopPropagation();
                onDelete(n.id);
              }}
            >
              Delete
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
}
