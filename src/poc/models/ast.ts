import type { AstNode, ExecutionContext } from "./types";
import { getByPath } from "../utils/path";

export function evalAst(node: AstNode, ctx: ExecutionContext): any {
  switch (node.type) {
    case "num":
    case "str":
    case "bool":
      return node.value;

    case "var":
      return getByPath(ctx, node.path);

    case "binary": {
      const l = evalAst(node.left, ctx);
      const r = evalAst(node.right, ctx);
      const ln = Number(l ?? 0);
      const rn = Number(r ?? 0);

      switch (node.op) {
        case "+":
          return ln + rn;
        case "-":
          return ln - rn;
        case "*":
          return ln * rn;
        case "/":
          return rn === 0 ? null : ln / rn;
      }
    }

    case "compare": {
      const l = evalAst(node.left, ctx);
      const r = evalAst(node.right, ctx);
      switch (node.op) {
        case ">":
          return l > r;
        case ">=":
          return l >= r;
        case "<":
          return l < r;
        case "<=":
          return l <= r;
        case "==":
          return l === r;
        case "!=":
          return l !== r;
      }
    }

    case "logical": {
      const values = node.args.map((a) => Boolean(evalAst(a, ctx)));
      return node.op === "AND" ? values.every(Boolean) : values.some(Boolean);
    }

    case "not":
      return !Boolean(evalAst(node.arg, ctx));
  }
}
