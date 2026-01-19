import * as React from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import type { InputType, DataSrc } from "./InputConfigPage";

export type InputCreatePayload = {
  Qset_Id: number;
  Input_group: string;
  Input_code: string;
  Input_text: string;
  Global_or_Client: "Global" | "Client";
  Input_dtype: InputType;
  Input_repeat: "Y" | "N";
  compute_formula?: string;
  data_src?: DataSrc;
  Input_showhide_formula?: string;
};

export default function AddInputConfigDialog({
  open,
  onOpenChange,
  groups,
  onAddGroup,
  onCreate,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  groups: string[];
  onAddGroup: (group: string) => void;
  onCreate: (payload: InputCreatePayload) => void;
}) {
  // POC: Qset list
  const qsets = [
    { id: 1, label: "QSet 1" },
    { id: 2, label: "QSet 2" },
    { id: 3, label: "QSet 3" },
  ];

  const [Global_or_Client, setGoc] = React.useState<"Global" | "Client">("Global");
  const [Qset_Id, setQset] = React.useState<number>(1);

  const [Input_group, setGroup] = React.useState<string>("");
  const [newGroup, setNewGroup] = React.useState<string>("");

  const [Input_code, setCode] = React.useState("");
  const [Input_text, setText] = React.useState("");

  const [Input_dtype, setDtype] = React.useState<InputType>("number");
  const [Input_repeat, setRepeat] = React.useState(false);

  const [compute_formula, setComputeFormula] = React.useState("");
  const [data_src, setDataSrc] = React.useState<DataSrc>("TB");
  const [Input_showhide_formula, setShowHide] = React.useState("");

  React.useEffect(() => {
    if (!open) return;
    setGoc("Global");
    setQset(1);
    setGroup(groups?.[0] ?? "");
    setNewGroup("");
    setCode("");
    setText("");
    setDtype("number");
    setRepeat(false);
    setComputeFormula("");
    setDataSrc("TB");
    setShowHide("");
  }, [open, groups]);

  const isCompute = Input_dtype === "compute";
  const isList = Input_dtype === "ss_list" || Input_dtype === "ms_list";

  function addNewGroup() {
    const g = newGroup.trim();
    if (!g) return;
    onAddGroup(g);
    setGroup(g);
    setNewGroup("");
  }

  function submit() {
    const grp = Input_group.trim();
    if (!grp) return;
    if (Input_code.trim().length < 2) return;
    if (Input_text.trim().length < 2) return;

    onCreate({
      Qset_Id,
      Input_group: grp,
      Input_code: Input_code.trim(),
      Input_text: Input_text.trim(),
      Global_or_Client,
      Input_dtype,
      Input_repeat: Input_repeat ? "Y" : "N",
      compute_formula: isCompute ? compute_formula.trim() || undefined : undefined,
      data_src: isList ? data_src : undefined,
      Input_showhide_formula: Input_showhide_formula.trim() || undefined,
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="
          w-[96vw] max-h-[70%]  overflow-scroll sm:w-[92vw] lg:w-[72vw] xl:w-[64vw] 2xl:w-[56vw]
          max-w-none rounded-2xl p-0
        "
      >
        <div className="px-6 py-4 border-b">
          <DialogHeader>
            <DialogTitle className="text-lg">Input Screen</DialogTitle>
            <p className="text-sm text-muted-foreground">Create an input configuration (POC).</p>
          </DialogHeader>
        </div>

        <div className="p-6">
          <div className="rounded-2xl border p-6 space-y-6">
            {/* Global / Client */}
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <div className="text-sm font-medium">Scope</div>
              <RadioGroup
                value={Global_or_Client}
                onValueChange={(v) => setGoc(v as any)}
                className="flex gap-6"
              >
                <label className="flex items-center gap-2 text-sm">
                  <RadioGroupItem value="Global" /> Global
                </label>
                <label className="flex items-center gap-2 text-sm">
                  <RadioGroupItem value="Client" /> Client
                </label>
              </RadioGroup>
            </div>

            <Separator />

            {/* Qset */}
            <div className="grid grid-cols-1 md:grid-cols-[170px_1fr] gap-3 items-center">
              <div className="text-sm font-medium">Qset</div>
              <Select value={String(Qset_Id)} onValueChange={(v) => setQset(Number(v))}>
                <SelectTrigger className="rounded-xl">
                  <SelectValue placeholder="Select..." />
                </SelectTrigger>
                <SelectContent>
                  {qsets.map((q) => (
                    <SelectItem key={q.id} value={String(q.id)}>
                      {q.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Input Group (select + add new) */}
            <div className="grid grid-cols-1 md:grid-cols-[170px_1fr] gap-3 items-start">
              <div className="text-sm font-medium pt-2">Input Group</div>
              <div className="space-y-3">
                <Select value={Input_group} onValueChange={setGroup}>
                  <SelectTrigger className="rounded-xl">
                    <SelectValue placeholder="Select group..." />
                  </SelectTrigger>
                  <SelectContent>
                    {groups.map((g) => (
                      <SelectItem key={g} value={g}>
                        {g}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <div className="flex gap-2">
                  <Input
                    className="rounded-xl"
                    value={newGroup}
                    onChange={(e) => setNewGroup(e.target.value)}
                    placeholder="Add new group (optional)"
                  />
                  <Button variant="secondary" className="rounded-xl" onClick={addNewGroup}>
                    Add
                  </Button>
                </div>

                {/* <div className="text-xs text-muted-foreground">
                  Selection with option to add new (POC).
                </div> */}
              </div>
            </div>

            {/* Input Code */}
            <div className="grid grid-cols-1 md:grid-cols-[170px_1fr] gap-3 items-center">
              <div className="text-sm font-medium">Input Code</div>
              <Input
                className="rounded-xl"
                value={Input_code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="e.g. SALES_TOT"
              />
            </div>

            {/* Input text */}
            <div className="grid grid-cols-1 md:grid-cols-[170px_1fr] gap-3 items-center">
              <div className="text-sm font-medium">Input text (for display)</div>
              <Input
                className="rounded-xl"
                value={Input_text}
                onChange={(e) => setText(e.target.value)}
                placeholder="e.g. Sales Total (across states)"
              />
            </div>

            {/* Input type */}
            <div className="grid grid-cols-1 md:grid-cols-[170px_1fr] gap-3 items-start">
              <div className="text-sm font-medium pt-1">Input type</div>
              <RadioGroup
                value={Input_dtype}
                onValueChange={(v) => setDtype(v as any)}
                className="flex flex-wrap gap-6"
              >
                <label className="flex items-center gap-2 text-sm">
                  <RadioGroupItem value="number" /> Number
                </label>
                <label className="flex items-center gap-2 text-sm">
                  <RadioGroupItem value="percentage" /> Percentage
                </label>
                <label className="flex items-center gap-2 text-sm">
                  <RadioGroupItem value="text" /> Text
                </label>
                <label className="flex items-center gap-2 text-sm">
                  <RadioGroupItem value="ss_list" /> Single selection list
                </label>
                <label className="flex items-center gap-2 text-sm">
                  <RadioGroupItem value="ms_list" /> Multi selection list
                </label>
                <label className="flex items-center gap-2 text-sm">
                  <RadioGroupItem value="compute" /> Compute
                </label>
              </RadioGroup>
            </div>

            {/* Repeat */}
            <div className="flex items-center gap-3">
              <Checkbox checked={Input_repeat} onCheckedChange={(v) => setRepeat(Boolean(v))} />
              <div className="text-sm">Repeat</div>
            </div>

            {/* Compute formula */}
            <div className="grid grid-cols-1 md:grid-cols-[170px_1fr] gap-3 items-start">
              <div className="text-sm font-medium pt-2">Compute Formula</div>
              <div className="space-y-2">
                <Input
                  className="rounded-xl"
                  value={compute_formula}
                  onChange={(e) => setComputeFormula(e.target.value)}
                  placeholder="e.g. #GTOT_SALES_REG#"
                  disabled={!isCompute}
                />
                <div className="text-xs text-muted-foreground">(only for compute)</div>
              </div>
            </div>

            {/* Data Source */}
            <div className="grid grid-cols-1 md:grid-cols-[170px_1fr] gap-3 items-start">
              <div className="text-sm font-medium pt-2">Data Source</div>
              <div className="space-y-2">
                <Select
                  value={data_src}
                  onValueChange={(v) => setDataSrc(v as any)}
                  disabled={!isList}
                >
                  <SelectTrigger className="rounded-xl">
                    <SelectValue placeholder="Select source..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="TB">TB</SelectItem>
                    <SelectItem value="GL">GL</SelectItem>
                    <SelectItem value="NA">NA</SelectItem>
                  </SelectContent>
                </Select>

                <div className="text-xs text-muted-foreground">
                  Enter keywords or select source (applicable for ss_list, ms_list)
                </div>
              </div>
            </div>

            {/* Show/Hide formula */}
            <div className="grid grid-cols-1 md:grid-cols-[170px_1fr] gap-3 items-start">
              <div className="text-sm font-medium pt-2">Show/Hide Formula</div>
              <Textarea
                className="rounded-xl min-h-[90px]"
                value={Input_showhide_formula}
                onChange={(e) => setShowHide(e.target.value)}
                placeholder="(Simple formula - inline complex check - ??)"
              />
            </div>

            {/* Actions */}
            <div className="flex items-center gap-3 pt-2">
              <Button className="rounded-xl" onClick={submit}>
                Add Input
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
