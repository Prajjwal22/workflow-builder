import * as React from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";

type QApplicableFor = "federal" | "state" | "international";
type QType = "default" | "manual" | "conditional";
type QResponseType = "IRLQ" | "STIN" | "CTIN";

export type IRListConfigCreatePayload = {
  Q_setid: number;
  Q_text: string;
  Q_desc?: string;
  Q_applicable_for: QApplicableFor[];
  Q_type: QType;
  Q_response_type: QResponseType;
  Q_response?: string;
};

export default function IrQuestionConfigDialog({
  open,
  onOpenChange,
  onCreate,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onCreate: (payload: IRListConfigCreatePayload) => void;
}) {
  // POC: hardcoded sets (you can later replace with real config)
  const questionSets = [
    { id: 1, label: "Tax Year 2022" },
    { id: 2, label: "Tax Year 2023" },
    { id: 3, label: "Tax Year 2024" },
    { id: 4, label: "Tax Year 2025" },
  ];

  const [Q_setid, setSetId] = React.useState<number>(3);
  const [Q_text, setText] = React.useState("");
  const [Q_desc, setDesc] = React.useState("");

  const [app, setApp] = React.useState<QApplicableFor[]>(["federal"]);
  const [Q_type, setType] = React.useState<QType>("default");
  const [Q_response_type, setResponseType] = React.useState<QResponseType>("STIN");

  // response field (string) — for POC just allow input
  const [Q_response, setResponse] = React.useState("");

  React.useEffect(() => {
    if (!open) return;
    // reset each time modal opens (POC)
    setSetId(3);
    setText("");
    setDesc("");
    setApp(["federal"]);
    setType("default");
    setResponseType("STIN");
    setResponse("");
  }, [open]);

  function toggle(v: QApplicableFor) {
    setApp((prev) => (prev.includes(v) ? prev.filter((x) => x !== v) : [...prev, v]));
  }

  function submit() {
    if (Q_text.trim().length < 3) return;

    onCreate({
      Q_setid,
      Q_text: Q_text.trim(),
      Q_desc: Q_desc.trim() || undefined,
      Q_applicable_for: app,
      Q_type,
      Q_response_type,
      Q_response: Q_response.trim() || undefined,
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-6xl rounded-2xl">
        <DialogHeader>
          <DialogTitle>Add IR List Config</DialogTitle>
        </DialogHeader>

        {/* Left = wireframe form */}
        <div className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-[160px_1fr] gap-3 items-center">
            <div className="text-sm font-medium">Question Set</div>
            <Select value={String(Q_setid)} onValueChange={(v) => setSetId(Number(v))}>
              <SelectTrigger className="rounded-xl">
                <SelectValue placeholder="Select..." />
              </SelectTrigger>
              <SelectContent>
                {questionSets.map((s) => (
                  <SelectItem key={s.id} value={String(s.id)}>
                    {s.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-[160px_1fr] gap-3 items-start">
            <div className="text-sm font-medium pt-2">Question Text</div>
            <Input
              className="rounded-xl"
              value={Q_text}
              onChange={(e) => setText(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-[160px_1fr] gap-3 items-start">
            <div className="text-sm font-medium pt-2">Question Desc</div>
            <Textarea
              className="rounded-xl min-h-[90px]"
              value={Q_desc}
              onChange={(e) => setDesc(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-[160px_1fr] gap-3 items-start">
            <div className="text-sm font-medium pt-1">Applicability</div>
            <div className="flex flex-wrap gap-4">
              {(["federal", "state", "international"] as QApplicableFor[]).map((a) => (
                <label key={a} className="flex items-center gap-2 text-sm">
                  <Checkbox checked={app.includes(a)} onCheckedChange={() => toggle(a)} />
                  {a}
                </label>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-[160px_1fr] gap-3 items-start">
            <div className="text-sm font-medium pt-1">Type</div>
            <RadioGroup
              value={Q_type}
              onValueChange={(v) => setType(v as QType)}
              className="flex flex-wrap gap-6"
            >
              {(["default", "manual", "conditional"] as QType[]).map((t) => (
                <label key={t} className="flex items-center gap-2 text-sm">
                  <RadioGroupItem value={t} /> {t}
                </label>
              ))}
            </RadioGroup>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-[160px_1fr] gap-3 items-start">
            <div className="text-sm font-medium pt-1">Response Type</div>
            <RadioGroup
              value={Q_response_type}
              onValueChange={(v) => setResponseType(v as QResponseType)}
              className="space-y-2"
            >
              <label className="flex items-center gap-2 text-sm">
                <RadioGroupItem value="IRLQ" /> IRLQ (another question from IRL)
              </label>
              <label className="flex items-center gap-2 text-sm">
                <RadioGroupItem value="STIN" /> STIN (Standard Input)
              </label>
              <label className="flex items-center gap-2 text-sm">
                <RadioGroupItem value="CTIN" /> CTIN (Custom Input)
              </label>
            </RadioGroup>
          </div>

          <div className="flex items-center gap-3">
            <Button className="rounded-xl" onClick={submit}>
              Add
            </Button>
            <Button variant="secondary" className="rounded-xl" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
