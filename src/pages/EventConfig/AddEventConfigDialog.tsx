import * as React from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export type EventCreatePayload = {
  Event_Name: string;
  Event_Code: string;
};

export default function AddEventConfigDialog({
  open,
  onOpenChange,
  onCreate,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onCreate: (payload: EventCreatePayload) => void;
}) {
  const [Event_Name, setName] = React.useState("");
  const [Event_Code, setCode] = React.useState("");

  React.useEffect(() => {
    if (!open) return;
    setName("");
    setCode("");
  }, [open]);

  function submit() {
    if (Event_Name.trim().length < 2) return;
    if (Event_Code.trim().length < 2) return;
    onCreate({ Event_Name, Event_Code });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="
          w-[96vw] sm:w-[92vw] lg:w-[60vw] xl:w-[52vw]
          max-w-none rounded-2xl p-0
        "
      >
        <div className="px-6 py-4 border-b">
          <DialogHeader>
            <DialogTitle className="text-lg">Event Configuration</DialogTitle>
            <p className="text-sm text-muted-foreground">
              Add an event name and event code (as coded in the system).
            </p>
          </DialogHeader>
        </div>

        <div className="p-6">
          <div className="rounded-2xl border p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-[160px_1fr] items-center gap-3">
              <div className="text-sm font-medium">Event Name</div>
              <Input
                className="rounded-xl"
                value={Event_Name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Upload Trial Balance CY"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-[160px_1fr] items-start gap-3">
              <div className="text-sm font-medium pt-2">Event Code</div>
              <div className="space-y-2">
                <Input
                  className="rounded-xl"
                  value={Event_Code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="e.g. #UPD_TB_CY#"
                />
                <div className="text-xs text-destructive">(as coded in the system)</div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Button className="rounded-xl" onClick={submit}>
                Add Event
              </Button>
              <Button
                variant="secondary"
                className="rounded-xl"
                onClick={() => onOpenChange(false)}
              >
                Cancel
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
