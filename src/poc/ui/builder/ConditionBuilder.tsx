import { useMemo, useState } from "react";
import type { AstNode } from "../../models/types";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

type CompareOp = ">" | ">=" | "<" | "<=" | "==" | "!=";

export function ConditionBuilder({
  value,
  onChange,
  locked,
  variablePaths,
}: {
  value: AstNode | null;
  onChange: (ast: AstNode | null) => void;
  locked: boolean;
  variablePaths: string[];
}) {
  const [left, setLeft] = useState<string>(variablePaths[0] ?? "inputs.some_field");
  const [op, setOp] = useState<CompareOp>("==");
  const [rightType, setRightType] = useState<"number" | "string">("number");
  const [right, setRight] = useState<string>("");

  const astPreview = useMemo(() => {
    const rightNode: AstNode =
      rightType === "number"
        ? { type: "num", value: right === "" ? 0 : Number(right) }
        : { type: "str", value: right };

    return {
      type: "compare",
      op,
      left: { type: "var", path: left },
      right: rightNode,
    } as AstNode;
  }, [left, op, right, rightType]);

  return (
    <div className="space-y-2">
      <div className="grid grid-cols-3 gap-2">
        <select
          className="border rounded-md h-10 px-3 bg-background"
          value={left}
          onChange={(e) => setLeft(e.target.value)}
          disabled={locked}
        >
          {variablePaths.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>

        <select
          className="border rounded-md h-10 px-3 bg-background"
          value={op}
          onChange={(e) => setOp(e.target.value as CompareOp)}
          disabled={locked}
        >
          {([">", ">=", "<", "<=", "==", "!="] as CompareOp[]).map((x) => (
            <option key={x} value={x}>
              {x}
            </option>
          ))}
        </select>

        <select
          className="border rounded-md h-10 px-3 bg-background"
          value={rightType}
          onChange={(e) => setRightType(e.target.value as any)}
          disabled={locked}
        >
          <option value="number">number</option>
          <option value="string">string</option>
        </select>
      </div>

      <Input
        placeholder={rightType === "number" ? "Enter number" : "Enter text"}
        value={right}
        onChange={(e) => setRight(e.target.value)}
        disabled={locked}
      />

      <div className="flex items-center gap-2">
        <Button
          size="sm"
          variant="outline"
          disabled={locked}
          onClick={() => onChange(astPreview)}
        >
          Apply Condition
        </Button>

        <Button
          size="sm"
          variant="ghost"
          disabled={locked}
          onClick={() => onChange(null)}
        >
          Clear
        </Button>
      </div>

      <pre className="text-xs bg-muted p-2 rounded-md overflow-auto">
        {JSON.stringify(value ?? astPreview, null, 2)}
      </pre>
    </div>
  );
}
