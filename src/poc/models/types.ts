export type ValueType =
  | "number"
  | "string"
  | "boolean"
  | "date"
  | "select"
  | "currency"
  | "percent"
  | "file";

export type ParameterDefinition = {
  key: string;
  label: string;
  type: ValueType;
  required?: boolean;
  visibilityAst?: AstNode | null;

  placeholder?: string;
  helpText?: string;
  validations?: { min?: number; max?: number; regex?: string | null };
  options?: { label: string; value: string }[]; // for select
  // for file:
  file?: {
    allowedFormats?: string[]; // ["csv","xlsx"]
    maxSizeMB?: number;
  };
};

export type AstNode =
  | { type: "num"; value: number }
  | { type: "str"; value: string }
  | { type: "bool"; value: boolean }
  | { type: "var"; path: string } // inputs.*, derived.*, files.balance_sheet.parsed.*
  | { type: "binary"; op: "+" | "-" | "*" | "/"; left: AstNode; right: AstNode }
  | {
      type: "compare";
      op: ">" | ">=" | "<" | "<=" | "==" | "!=";
      left: AstNode;
      right: AstNode;
    }
  | { type: "logical"; op: "AND" | "OR"; args: AstNode[] }
  | { type: "not"; arg: AstNode };

export type DerivedDefinition = {
  key: string;
  label: string;
  valueType: "number" | "currency";
  expressionAst: AstNode;
};

export type RuleDefinition = {
  id: string;
  name: string;
  whenAst: AstNode;
};

export type WorkflowNode =
  | {
      id: string;
      type: "input";
      title: string;
      parameters: ParameterDefinition[];
    }
  | {
      id: string;
      type: "compute";
      title: string;
      derived: DerivedDefinition[];
    }
  | {
      id: string;
      type: "rule";
      title: string;
      mode: "ALL" | "ANY";
      rules: RuleDefinition[];
    }
  | {
      id: string;
      type: "message";
      title: string;
      severity: "success" | "warning" | "info" | "error";
      message: string;
    }
  | { id: string; type: "end"; title: string };

export type Edge = {
  from: string;
  to: string;

  // Optional label for builder UI (e.g. "If ratio >= 1.2")
  label?: string;

  // Condition to take this edge (multi-branch)
  conditionAst?: AstNode | null;

  // If true, this edge is default fallback
  isDefault?: boolean;

  // Lower number runs first (priority)
  priority?: number;
};

export type WorkflowDefinition = {
  id: string;
  name: string;
  status: "draft" | "published";
  version: number;
  entryNodeId: string;
  nodes: WorkflowNode[];
  edges: Edge[];
};

export type WorkflowVersion = {
  version: number;
  status: "draft" | "published";
  createdAt: string;
  publishedAt?: string;
  definition: WorkflowDefinition;
};

export type WorkflowRecord = {
  workflowId: string;
  name: string;
  versions: WorkflowVersion[];
};

export type ExecutionContext = {
  inputs: Record<string, any>;
  derived: Record<string, any>;
  files: Record<string, { fileId?: string; parsed?: any; mapping?: any }>;
};

export type NodeBase = { id: string; title?: string };

export type InputNode = NodeBase & {
  type: "input";
  parameters: ParameterDefinition[];
};

export type TraceEvent =
  | { type: "NAVIGATE"; from?: string; to: string }
  | { type: "INPUT_SAVED"; key: string; value: any }
  | { type: "FILE_PARSED"; key: string; parsed: any }
  | { type: "DERIVED_COMPUTED"; key: string; value: any }
  | { type: "RULE_EVAL"; ruleId: string; name: string; result: boolean }
  | { type: "NODE_RESULT"; nodeId: string; result: "pass" | "fail" | "none" };
