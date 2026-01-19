import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { EventCreatePayload } from "./AddEventConfigDialog";
import AddEventConfigDialog from "./AddEventConfigDialog";
import { loadLS, saveLS } from "@/lib/storage";

type EventRow = {
  Event_Id: number;
  Event_Name: string;
  Event_Code: string;
};

function nextId(rows: EventRow[]) {
  return rows.length === 0 ? 1 : Math.max(...rows.map((r) => r.Event_Id)) + 1;
}

const LS_KEY = "poc:event-config:rows";

export default function EventConfigPage() {
  const [open, setOpen] = React.useState(false);

  // ✅ load once from localStorage
  const [rows, setRows] = React.useState<EventRow[]>(() => loadLS<EventRow[]>(LS_KEY, []));

  // ✅ persist whenever rows changes
  React.useEffect(() => {
    saveLS(LS_KEY, rows);
  }, [rows]);

  function onCreate(payload: EventCreatePayload) {
    setRows((prev) => [
      ...prev,
      {
        Event_Id: nextId(prev),
        Event_Name: payload.Event_Name.trim(),
        Event_Code: payload.Event_Code.trim(),
      },
    ]);
    setOpen(false);
  }

  function onDelete(id: number) {
    setRows((prev) => prev.filter((r) => r.Event_Id !== id));
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Event Config</h1>
          <p className="text-sm text-muted-foreground">
            Add events 
          </p>
        </div>

        <Button className="rounded-xl" onClick={() => setOpen(true)}>
          + Add Event Config
        </Button>
      </div>

      {/* Table */}
      <Card className="rounded-2xl">
        <CardHeader className="flex-row items-center justify-between">
          <CardTitle>Event List</CardTitle>
          <Badge variant="secondary" className="rounded-lg">
            {rows.length} records
          </Badge>
        </CardHeader>

        <CardContent>
          <div className="rounded-xl border overflow-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="whitespace-nowrap">Event_Id</TableHead>
                  <TableHead className="min-w-[360px]">Event_Name</TableHead>
                  <TableHead className="min-w-[240px]">Event_Code</TableHead>
                  <TableHead className="whitespace-nowrap text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {rows.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="text-muted-foreground">
                      No events yet. Click “Add Event Config”.
                    </TableCell>
                  </TableRow>
                ) : (
                  rows.map((r) => (
                    <TableRow key={r.Event_Id}>
                      <TableCell className="whitespace-nowrap">{r.Event_Id}</TableCell>
                      <TableCell className="font-medium">{r.Event_Name}</TableCell>
                      <TableCell className="font-mono">{r.Event_Code}</TableCell>
                      <TableCell className="text-right">
                        <Button
                          size="sm"
                          variant="destructive"
                          className="rounded-lg"
                          onClick={() => onDelete(r.Event_Id)}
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

      {/* Popup */}
      <AddEventConfigDialog open={open} onOpenChange={setOpen} onCreate={onCreate} />
    </div>
  );
}
