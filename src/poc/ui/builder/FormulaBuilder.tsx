import { useMemo, useState } from "react";
import type { AstNode } from "../../models/types";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

type BinOp = "+" | "-" | "*" | "/";

export function FormulaBuilder({
  value,
  onChange,
  locked,
}: {
  value: AstNode;
  onChange: (ast: AstNode) => void;
  locked: boolean;
}) {
  const [leftPath, setLeftPath] = useState<string>("inputs.gross_income");
  const [op, setOp] = useState<BinOp>("-");
  const [rightPath, setRightPath] = useState<string>("inputs.deductions");

  const preview = useMemo<AstNode>(() => {
    return {
      type: "binary",
      op,
      left: { type: "var", path: leftPath },
      right: { type: "var", path: rightPath },
    };
  }, [leftPath, rightPath, op]);

  return (
    <div className="space-y-2">
      <div className="grid grid-cols-3 gap-2">
        <Input
          value={leftPath}
          onChange={(e) => setLeftPath(e.target.value)}
          disabled={locked}
          placeholder="inputs.some_field"
        />
        <select
          className="border rounded-md h-10 px-3 bg-background"
          value={op}
          onChange={(e) => setOp(e.target.value as BinOp)}
          disabled={locked}
        >
          {(["+", "-", "*", "/"] as BinOp[]).map((x) => (
            <option key={x} value={x}>
              {x}
            </option>
          ))}
        </select>
        <Input
          value={rightPath}
          onChange={(e) => setRightPath(e.target.value)}
          disabled={locked}
          placeholder="inputs.other_field"
        />
      </div>

      <div className="flex items-center gap-2">
        <Button size="sm" variant="outline" disabled={locked} onClick={() => onChange(preview)}>
          Apply Formula
        </Button>
      </div>

      <pre className="text-xs bg-muted p-2 rounded-md overflow-auto">
        {JSON.stringify(value ?? preview, null, 2)}
      </pre>
    </div>
  );
}
