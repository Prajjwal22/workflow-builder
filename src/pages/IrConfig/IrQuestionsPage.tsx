import * as React from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import IrQuestionConfigDialog, { type IRListConfigCreatePayload } from "./IrQuestionConfigDialog";
import { loadLS, saveLS } from "@/lib/storage";

const LS_KEY = "poc:ir-config:rows";

type QApplicableFor = "federal" | "state" | "international";
type QType = "default" | "manual" | "conditional";
type QResponseType = "IRLQ" | "STIN" | "CTIN";

type IRListConfigRow = {
  Q_id: number;
  Q_setid: number;
  Q_Code: string;
  Q_text: string;
  Q_desc?: string;
  Q_applicable_for: QApplicableFor[];
  Q_type: QType;
  Q_response_type: QResponseType;
  Q_response?: string;
};

function nextId(rows: IRListConfigRow[]) {
  return rows.length === 0 ? 1 : Math.max(...rows.map((r) => r.Q_id)) + 1;
}

function generateCode(id: number) {
  // Q_01, Q_02...
  return `Q_${String(id).padStart(2, "0")}`;
}

function labelResponseType(v: QResponseType) {
  if (v === "IRLQ") return "IRLQ (another question)";
  if (v === "STIN") return "STIN (Standard Input)";
  return "CTIN (Custom Input)";
}

export default function IrQuestionsPage() {
  const [open, setOpen] = React.useState(false);

  // IMPORTANT: start empty (no dummy rows)
  const [rows, setRows] = React.useState<IRListConfigRow[]>(() =>
    loadLS<IRListConfigRow[]>(LS_KEY, [])
  );

  React.useEffect(() => {
    saveLS(LS_KEY, rows);
  }, [rows]);

  function handleCreate(payload: IRListConfigCreatePayload) {
    try {
      setRows((prev) => {
        const id = nextId(prev);

        const row: IRListConfigRow = {
          Q_id: id,
          Q_setid: payload.Q_setid,
          Q_Code: generateCode(id),
          Q_text: payload.Q_text,
          Q_desc: payload.Q_desc,
          Q_applicable_for: payload.Q_applicable_for,
          Q_type: payload.Q_type,
          Q_response_type: payload.Q_response_type,
          Q_response: payload.Q_response,
        };

        return [...prev, row];
      });

      setOpen(false);
    } catch (error) {
      console.log(error);
    }
  }

  function deleteRow(id: number) {
    setRows((prev) => prev.filter((r) => r.Q_id !== id));
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">IR Config</h1>
          <p className="text-sm text-muted-foreground">
            Add IR List Config from modal
          </p>
        </div>

        <Button className="rounded-xl" onClick={() => setOpen(true)}>
          + Add IR LIST CFG
        </Button>
      </div>

      {/* Table */}
      <Card className="rounded-2xl p-2">
        <CardHeader className="flex-row items-center justify-between">
          <CardTitle>IR List Config</CardTitle>
          <Badge variant="secondary" className="rounded-lg">
            {rows.length} records
          </Badge>
        </CardHeader>

        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="whitespace-nowrap">Q_id</TableHead>
                <TableHead className="whitespace-nowrap">Q_setid</TableHead>
                <TableHead className="whitespace-nowrap">Q_Code</TableHead>
                <TableHead className="">Q_text</TableHead>
                <TableHead className="">Q_desc</TableHead>
                <TableHead className="">
                  Q_applicable_for (federal / state / international)
                </TableHead>
                <TableHead className="whitespace-nowrap">
                  Q_type (default / conditional / manual)
                </TableHead>
                <TableHead className="">Q_response_type (IRLQ / STIN / CTIN)</TableHead>
                <TableHead className="">Q_response</TableHead>
                <TableHead className="whitespace-nowrap text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {rows.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={10} className="text-muted-foreground">
                    No configs yet. Click “Add IR LIST CFG” to create one.
                  </TableCell>
                </TableRow>
              ) : (
                rows.map((r) => (
                  <TableRow key={r.Q_id}>
                    <TableCell className="whitespace-nowrap">{r.Q_id}</TableCell>
                    <TableCell className="whitespace-nowrap">{r.Q_setid}</TableCell>
                    <TableCell className="whitespace-nowrap font-medium">{r.Q_Code}</TableCell>

                    <TableCell className="align-top">
                      <div className="whitespace-pre-wrap leading-relaxed">{r.Q_text}</div>
                    </TableCell>

                    <TableCell className="align-top">
                      <div className="whitespace-pre-wrap text-muted-foreground">
                        {r.Q_desc ?? "-"}
                      </div>
                    </TableCell>

                    <TableCell className="align-top">
                      <div className="flex flex-wrap gap-2">
                        {r.Q_applicable_for.map((a) => (
                          <Badge key={a} variant="outline" className="rounded-lg">
                            {a}
                          </Badge>
                        ))}
                      </div>
                    </TableCell>

                    <TableCell className="whitespace-nowrap">
                      <Badge variant="secondary" className="rounded-lg">
                        {r.Q_type}
                      </Badge>
                    </TableCell>

                    <TableCell className="align-top">
                      <div className="text-sm">{labelResponseType(r.Q_response_type)}</div>
                    </TableCell>

                    <TableCell className="align-top">
                      <div className="whitespace-pre-wrap text-sm">{r.Q_response ?? "-"}</div>
                    </TableCell>

                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          size="sm"
                          variant="destructive"
                          className="rounded-lg"
                          onClick={() => deleteRow(r.Q_id)}
                        >
                          Delete
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Modal */}
      <IrQuestionConfigDialog open={open} onOpenChange={setOpen} onCreate={handleCreate} />
    </div>
  );
}
