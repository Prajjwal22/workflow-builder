import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";

import type {
    WorkflowDefinition,
    WorkflowNode,
    Edge,
    ParameterDefinition,
    AstNode,
} from "../models/types";

import { makeId } from "../utils/id";
import { loadJSON, saveJSON, STORAGE_KEY } from "../utils/storage";

import { NodeList } from "./builder/NodeList";
import { NodeEditor } from "./builder/NodeEditor";
import { EdgeEditor } from "./builder/EdgeEditor";

type WorkflowVersion = {
  version: number;
  status: "draft" | "published";
  createdAt: string;
  publishedAt?: string;
  definition: WorkflowDefinition;
};

type WorkflowRecord = {
  workflowId: string;
  name: string;
  versions: WorkflowVersion[];
};

function emptyWorkflow(version: number): WorkflowDefinition {
  const startId = "node_start";
  const endId = "node_end";
  return {
    id: "wf_tax_poc",
    name: "US TAX CORP - POC",
    status: "draft",
    version,
    entryNodeId: startId,
    nodes: [
      {
        id: startId,
        type: "input",
        title: "Start (Inputs)",
        parameters: [],
      },
      {
        id: endId,
        type: "end",
        title: "End",
      },
    ],
    edges: [
      {
        from: startId,
        to: endId,
        isDefault: true,
        priority: 999,
        label: "Default",
      },
    ],
  };
}

function createDefaultRecord(): WorkflowRecord {
  const now = new Date().toISOString();
  return {
    workflowId: "wf_tax_poc",
    name: "US TAX CORP - POC",
    versions: [
      {
        version: 1,
        status: "draft",
        createdAt: now,
        definition: emptyWorkflow(1),
      },
    ],
  };
}

export default function BuilderPage() {
  const [record, setRecord] = useState<WorkflowRecord | null>(null);
  const [activeVersion, setActiveVersion] = useState<number>(1);
  const [selectedNodeId, setSelectedNodeId] = useState<string>("");

  useEffect(() => {
    const existing = loadJSON<WorkflowRecord>(STORAGE_KEY);
    const rec = existing ?? createDefaultRecord();
    setRecord(rec);
    setActiveVersion(rec.versions[rec.versions.length - 1].version);
    setSelectedNodeId(rec.versions[rec.versions.length - 1].definition.entryNodeId);
  }, []);

  const active = useMemo(() => {
    if (!record) return null;
    return record.versions.find((v) => v.version === activeVersion) ?? null;
  }, [record, activeVersion]);

  const definition = active?.definition ?? null;
  const isPublished = active?.status === "published";

  function persist(next: WorkflowRecord) {
    setRecord(next);
    saveJSON(STORAGE_KEY, next);
  }

  function updateDefinition(nextDef: WorkflowDefinition) {
    if (!record || !active) return;
    if (active.status !== "draft") return; // lock published

    const versions = record.versions.map((v) =>
      v.version === activeVersion ? { ...v, definition: nextDef } : v
    );
    persist({ ...record, versions });
  }

  function addNode(type: WorkflowNode["type"]) {
    if (!definition) return;

    const id = makeId("node");
    let node: WorkflowNode;

    if (type === "input") {
      node = { id, type, title: "Input Node", parameters: [] };
    } else if (type === "compute") {
      node = { id, type, title: "Compute Node", derived: [] as any };
    } else if (type === "rule") {
      node = { id, type, title: "Rule Node", rules: [], mode: "ALL" };
    } else if (type === "message") {
      node = { id, type, title: "Message", message: "Message text", severity: "info" };
    } else {
      node = { id, type: "end", title: "End" };
    }

    const nextDef: WorkflowDefinition = {
      ...definition,
      nodes: [...definition.nodes, node],
    };
    updateDefinition(nextDef);
    setSelectedNodeId(id);
  }

  function deleteNode(nodeId: string) {
    if (!definition) return;
    if (nodeId === definition.entryNodeId) return;

    const nextNodes = definition.nodes.filter((n) => n.id !== nodeId);
    const nextEdges = definition.edges.filter((e) => e.from !== nodeId && e.to !== nodeId);

    const nextDef: WorkflowDefinition = { ...definition, nodes: nextNodes, edges: nextEdges };
    updateDefinition(nextDef);

    if (selectedNodeId === nodeId) {
      setSelectedNodeId(definition.entryNodeId);
    }
  }

  function publishActiveDraft() {
    if (!record || !active || active.status !== "draft") return;

    const now = new Date().toISOString();

    const published: WorkflowVersion = {
      ...active,
      status: "published",
      publishedAt: now,
    };

    const nextVersionNum = active.version + 1;
    const nextDraft: WorkflowVersion = {
      version: nextVersionNum,
      status: "draft",
      createdAt: now,
      definition: {
        ...structuredClone(active.definition),
        version: nextVersionNum,
        status: "draft",
      },
    };

    const versions = record.versions
      .filter((v) => v.version !== active.version)
      .concat([published, nextDraft])
      .sort((a, b) => a.version - b.version);

    persist({ ...record, versions });
    setActiveVersion(nextDraft.version);
    setSelectedNodeId(nextDraft.definition.entryNodeId);
  }

  if (!record || !definition) {
    return <div className="p-6">Loading…</div>;
  }

  const selectedNode = definition.nodes.find((n) => n.id === selectedNodeId) ?? null;

  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="text-lg font-semibold">{record.name}</div>
          <div className="text-sm text-muted-foreground flex items-center gap-2">
            Version <Badge variant="secondary">{activeVersion}</Badge>
            <Badge variant={isPublished ? "default" : "outline"}>
              {isPublished ? "Published" : "Draft"}
            </Badge>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            onClick={() => setActiveVersion(record.versions[record.versions.length - 1].version)}
          >
            Latest
          </Button>

          <Button
            onClick={publishActiveDraft}
            disabled={isPublished}
          >
            Publish Draft
          </Button>
        </div>
      </div>

      <Separator />

      <div className="grid grid-cols-12 gap-4">
        {/* LEFT: Node list */}
        <Card className="col-span-3 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="font-medium">Nodes</div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="outline" onClick={() => addNode("input")} disabled={isPublished}>
              + Input
            </Button>
            <Button size="sm" variant="outline" onClick={() => addNode("compute")} disabled={isPublished}>
              + Compute
            </Button>
            <Button size="sm" variant="outline" onClick={() => addNode("rule")} disabled={isPublished}>
              + Rule
            </Button>
            <Button size="sm" variant="outline" onClick={() => addNode("message")} disabled={isPublished}>
              + Message
            </Button>
            <Button size="sm" variant="outline" onClick={() => addNode("end")} disabled={isPublished}>
              + End
            </Button>
          </div>

          <NodeList
            nodes={definition.nodes}
            selectedNodeId={selectedNodeId}
            onSelect={setSelectedNodeId}
            onDelete={deleteNode}
            locked={isPublished}
            entryNodeId={definition.entryNodeId}
          />
        </Card>

        {/* MIDDLE: Node editor */}
        <Card className="col-span-5 p-4 space-y-3">
          <div className="font-medium">Node Editor</div>
          {selectedNode ? (
            <NodeEditor
              locked={isPublished}
              node={selectedNode}
              allNodes={definition.nodes}
              onChange={(nextNode) => {
                const nextDef: WorkflowDefinition = {
                  ...definition,
                  nodes: definition.nodes.map((n) => (n.id === nextNode.id ? nextNode : n)),
                };
                updateDefinition(nextDef);
              }}
            />
          ) : (
            <div className="text-sm text-muted-foreground">Select a node to edit</div>
          )}
        </Card>

        {/* RIGHT: Edge editor */}
        <Card className="col-span-4 p-4 space-y-3">
          <div className="font-medium">Transitions</div>
          {selectedNode ? (
            <EdgeEditor
              locked={isPublished}
              fromNodeId={selectedNode.id}
              nodes={definition.nodes}
              edges={definition.edges}
              onChange={(nextEdges) => {
                const nextDef: WorkflowDefinition = { ...definition, edges: nextEdges };
                updateDefinition(nextDef);
              }}
            />
          ) : (
            <div className="text-sm text-muted-foreground">Select a node to edit transitions</div>
          )}
        </Card>
      </div>
    </div>
  );
}
