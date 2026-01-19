import type { ExecutionContext, TraceEvent } from "../models/types";

export function TracePanel({ ctx, trace }: { ctx: ExecutionContext; trace: TraceEvent[] }) {
  return (
    <div className="space-y-4">
      <div className="rounded-md border p-3">
        <div className="mb-2 text-sm font-semibold">Execution Context</div>
        <pre className="max-h-72 overflow-auto rounded bg-muted p-3 text-xs">
          {JSON.stringify(ctx, null, 2)}
        </pre>
      </div>

      <div className="rounded-md border p-3">
        <div className="mb-2 text-sm font-semibold">Trace (Audit)</div>
        <pre className="max-h-72 overflow-auto rounded bg-muted p-3 text-xs">
          {JSON.stringify(trace, null, 2)}
        </pre>
      </div>
    </div>
  );
}
