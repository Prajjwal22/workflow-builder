import * as React from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { loadLS, saveLS } from "@/lib/storage";
import type { InputCreatePayload } from "./AddInputConfigDialog";
import AddInputConfigDialog from "./AddInputConfigDialog";

export type InputType = "number" | "percentage" | "text" | "ss_list" | "ms_list" | "compute";

export type DataSrc = "TB" | "GL" | "NA";

export type InputRow = {
  Input_id: number;
  Qset_Id: number;
  Input_group: string;
  Input_code: string;
  Input_text: string;
  Global_or_Client: "Global" | "Client";
  Input_dtype: InputType;
  Input_repeat: "Y" | "N";
  compute_formula?: string; // only for compute
  data_src?: DataSrc; // applicable for ss_list, ms_list (and you may allow for others)
  Input_showhide_formula?: string; // keep as text for now
};

const LS_KEY = "poc:input-config:rows";
const LS_GROUPS_KEY = "poc:input-config:groups";

function nextId(rows: InputRow[]) {
  return rows.length === 0 ? 1 : Math.max(...rows.map((r) => r.Input_id)) + 1;
}

export default function InputConfigPage() {
  const [open, setOpen] = React.useState(false);

  // ✅ Persisted rows
  const [rows, setRows] = React.useState<InputRow[]>(() => loadLS<InputRow[]>(LS_KEY, []));

  // ✅ Persisted groups for “selection with option to add new”
  const [groups, setGroups] = React.useState<string[]>(() =>
    loadLS<string[]>(LS_GROUPS_KEY, ["SALES_REG", "TB_CY", "TB_PY", "Sec_Sales"])
  );

  React.useEffect(() => saveLS(LS_KEY, rows), [rows]);
  React.useEffect(() => saveLS(LS_GROUPS_KEY, groups), [groups]);

  function onCreate(payload: InputCreatePayload) {
    setRows((prev) => {
      const id = nextId(prev);
      const newRow: InputRow = { Input_id: id, ...payload };
      return [...prev, newRow];
    });

    // ensure group saved
    setGroups((prev) =>
      prev.includes(payload.Input_group) ? prev : [...prev, payload.Input_group]
    );

    setOpen(false);
  }

  function onDelete(id: number) {
    setRows((prev) => prev.filter((r) => r.Input_id !== id));
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Input Config</h1>
          <p className="text-sm text-muted-foreground">
            Add inputs config.
          </p>
        </div>

        <div className="flex gap-2">
          <Button variant="outline" className="rounded-xl" onClick={() => setRows([])}>
            Clear All
          </Button>
          <Button className="rounded-xl" onClick={() => setOpen(true)}>
            + Add Input Config
          </Button>
        </div>
      </div>

      {/* Table */}
      <Card className="rounded-2xl">
        <CardHeader className="flex-row items-center justify-between">
          <CardTitle>Input Config Table</CardTitle>
          <Badge variant="secondary" className="rounded-lg">
            {rows.length} records
          </Badge>
        </CardHeader>

        <CardContent className="overflow-scroll w-[80%]">
          <div className="rounded-xl border overflow-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="whitespace-nowrap">Input_id</TableHead>
                  <TableHead className="whitespace-nowrap">Qset_Id</TableHead>
                  <TableHead className="whitespace-nowrap">Input_group</TableHead>
                  <TableHead className="whitespace-nowrap">Input_code</TableHead>
                  <TableHead className="">Input_text (for display)</TableHead>
                  <TableHead className="whitespace-nowrap">Global or Client</TableHead>
                  <TableHead className="whitespace-nowrap">
                    Input_dtype (number, percentage, text, ss_list, ms_list, compute)
                  </TableHead>
                  <TableHead className="whitespace-nowrap">Input_repeat (Y/N)</TableHead>
                  <TableHead className="">compute_formula (only for compute)</TableHead>
                  <TableHead className="whitespace-nowrap">
                    data_src (applicable for ss_list, ms_list)
                  </TableHead>
                  <TableHead className="">Input_showhide_formula</TableHead>
                  <TableHead className="whitespace-nowrap text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {rows.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={12} className="text-muted-foreground">
                      No inputs yet. Click “Add Input Config”.
                    </TableCell>
                  </TableRow>
                ) : (
                  rows.map((r) => (
                    <TableRow key={r.Input_id}>
                      <TableCell className="whitespace-nowrap">{r.Input_id}</TableCell>
                      <TableCell className="whitespace-nowrap">{r.Qset_Id}</TableCell>
                      <TableCell className="whitespace-nowrap font-medium">
                        {r.Input_group}
                      </TableCell>
                      <TableCell className="whitespace-nowrap">{r.Input_code}</TableCell>
                      <TableCell className="align-top">
                        <div className="whitespace-pre-wrap leading-relaxed">{r.Input_text}</div>
                      </TableCell>
                      <TableCell className="whitespace-nowrap">{r.Global_or_Client}</TableCell>
                      <TableCell className="whitespace-nowrap">{r.Input_dtype}</TableCell>
                      <TableCell className="whitespace-nowrap">{r.Input_repeat}</TableCell>
                      <TableCell className="align-top">
                        <div className="whitespace-pre-wrap">{r.compute_formula ?? "-"}</div>
                      </TableCell>
                      <TableCell className="whitespace-nowrap">{r.data_src ?? "-"}</TableCell>
                      <TableCell className="align-top">
                        <div className="whitespace-pre-wrap">{r.Input_showhide_formula ?? "-"}</div>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          size="sm"
                          variant="destructive"
                          className="rounded-lg"
                          onClick={() => onDelete(r.Input_id)}
                        >
                          Delete
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Modal */}
      <AddInputConfigDialog
        open={open}
        onOpenChange={setOpen}
        groups={groups}
        onAddGroup={(g) => setGroups((prev) => (prev.includes(g) ? prev : [...prev, g]))}
        onCreate={onCreate}
      />
    </div>
  );
}
