import { useEffect, useState } from "react";
import { z } from "zod";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useCreatePerson, useUpdatePerson } from "@/hooks/usePersons";
import type { PersonDTO, Gender } from "@vansh/shared-types";
import { ApiClientError } from "@/lib/api";

export type AddPersonContext =
  | { mode: "standalone" }
  | { mode: "add-child"; anchorPersonId: string }
  | { mode: "add-parent"; anchorPersonId: string; parentRole: "father" | "mother" }
  | { mode: "add-spouse"; anchorPersonId: string }
  | { mode: "add-sibling"; anchorPersonId: string };

interface Props {
  open: boolean;
  onClose: () => void;
  treeId: string;
  persons: PersonDTO[];
  editingPerson?: PersonDTO | null;
  context?: AddPersonContext;
  onSuccess?: (person: PersonDTO) => void;
}

const formSchema = z.object({
  name: z.string().min(1, "Name required").max(100),
  gender: z.enum(["M", "F", "O"]),
  dob: z.string().optional(),
  nickname: z.string().optional(),
  isDeceased: z.boolean(),
});

type FormValues = z.infer<typeof formSchema>;

const defaultValues: FormValues = {
  name: "",
  gender: "M",
  dob: "",
  nickname: "",
  isDeceased: false,
};

export function AddPersonModal({
  open,
  onClose,
  treeId,
  persons,
  editingPerson,
  context,
  onSuccess,
}: Props) {
  const [values, setValues] = useState<FormValues>(defaultValues);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);

  const createMutation = useCreatePerson(treeId);
  const updateMutation = useUpdatePerson(treeId);

  const anchor =
    context && context.mode !== "standalone"
      ? persons.find(
          (p) =>
            "anchorPersonId" in context && p.id === context.anchorPersonId
        )
      : null;

  useEffect(() => {
    if (!open) return;
    setServerError(null);
    setErrors({});

    if (editingPerson) {
      setValues({
        name: editingPerson.name,
        gender: editingPerson.gender,
        dob: editingPerson.dob ? editingPerson.dob.slice(0, 10) : "",
        nickname: editingPerson.nickname ?? "",
        isDeceased: editingPerson.isDeceased,
      });
      return;
    }

    const base: FormValues = { ...defaultValues };
    if (context && context.mode !== "standalone") {
      if (context.mode === "add-child") {
        const a = anchor;
        if (a) {
          if (a.gender === "M") {
            const wife = a.spouseIds
              .map((id) => persons.find((p) => p.id === id))
              .find((s) => s?.gender === "F");
            if (wife) base.gender = "M"; // default child gender
          }
        }
      } else if (context.mode === "add-parent") {
        base.gender = context.parentRole === "father" ? "M" : "F";
      } else if (context.mode === "add-spouse") {
        base.gender = anchor?.gender === "M" ? "F" : "M";
      }
    }
    setValues(base);
  }, [open, editingPerson, context, anchor, persons]);

  const title =
    editingPerson
      ? "Edit Person"
      : context?.mode === "add-child"
      ? `Add Child of ${anchor?.name ?? ""}`
      : context?.mode === "add-parent"
      ? `Add ${context.parentRole === "father" ? "Father" : "Mother"} of ${anchor?.name ?? ""}`
      : context?.mode === "add-spouse"
      ? `Add Spouse of ${anchor?.name ?? ""}`
      : context?.mode === "add-sibling"
      ? `Add Sibling of ${anchor?.name ?? ""}`
      : "Add Person";

  async function handleSubmit() {
    setServerError(null);
    const parsed = formSchema.safeParse(values);
    if (!parsed.success) {
      const fe: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        fe[issue.path.join(".")] = issue.message;
      }
      setErrors(fe);
      return;
    }
    setErrors({});

    const payload = {
      name: parsed.data.name,
      gender: parsed.data.gender as Gender,
      dob: parsed.data.dob || undefined,
      nickname: parsed.data.nickname || undefined,
      isDeceased: parsed.data.isDeceased,
    };

    try {
      if (editingPerson) {
        const updated = await updateMutation.mutateAsync({
          personId: editingPerson.id,
          input: payload,
        });
        onSuccess?.(updated);
        onClose();
        return;
      }

      // Create path — handle context-specific link after create
      const refs: {
        fatherId?: string;
        motherId?: string;
        spouseIds?: string[];
      } = {};

      if (context?.mode === "add-child" && anchor) {
        if (anchor.gender === "M") {
          refs.fatherId = anchor.id;
          const wife = anchor.spouseIds
            .map((id) => persons.find((p) => p.id === id))
            .find((s) => s?.gender === "F");
          if (wife) refs.motherId = wife.id;
        } else if (anchor.gender === "F") {
          refs.motherId = anchor.id;
          const husband = anchor.spouseIds
            .map((id) => persons.find((p) => p.id === id))
            .find((s) => s?.gender === "M");
          if (husband) refs.fatherId = husband.id;
        }
      } else if (context?.mode === "add-sibling" && anchor) {
        if (anchor.fatherId) refs.fatherId = anchor.fatherId;
        if (anchor.motherId) refs.motherId = anchor.motherId;
      }

      const created = await createMutation.mutateAsync({
        ...payload,
        ...refs,
      });

      // Post-create link for parent / spouse
      if (context?.mode === "add-parent" && anchor) {
        const update =
          context.parentRole === "father"
            ? { fatherId: created.id }
            : { motherId: created.id };
        await updateMutation.mutateAsync({
          personId: anchor.id,
          input: update,
        });
      } else if (context?.mode === "add-spouse" && anchor) {
        const newSpouseIds = [...anchor.spouseIds, created.id];
        await updateMutation.mutateAsync({
          personId: anchor.id,
          input: { spouseIds: newSpouseIds },
        });
      }

      onSuccess?.(created);
      onClose();
    } catch (e) {
      if (e instanceof ApiClientError) {
        setServerError(e.message);
        if (e.fields) setErrors(e.fields);
      } else {
        setServerError("Something went wrong");
      }
    }
  }

  const busy = createMutation.isPending || updateMutation.isPending;

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>
            {editingPerson
              ? "Update details"
              : "Add details — relationship links auto-apply on save"}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          <div>
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              value={values.name}
              onChange={(e) => setValues({ ...values, name: e.target.value })}
              placeholder="Full name"
              maxLength={100}
            />
            {errors.name && (
              <p className="text-xs text-red-600 mt-1">{errors.name}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Gender</Label>
              <select
                className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
                value={values.gender}
                onChange={(e) =>
                  setValues({ ...values, gender: e.target.value as Gender })
                }
              >
                <option value="M">Male</option>
                <option value="F">Female</option>
                <option value="O">Other</option>
              </select>
            </div>
            <div>
              <Label htmlFor="dob">DOB</Label>
              <Input
                id="dob"
                type="date"
                value={values.dob}
                onChange={(e) => setValues({ ...values, dob: e.target.value })}
              />
            </div>
          </div>

          <div>
            <Label htmlFor="nickname">Nickname (optional)</Label>
            <Input
              id="nickname"
              value={values.nickname}
              onChange={(e) =>
                setValues({ ...values, nickname: e.target.value })
              }
              placeholder="e.g., Chintu, Guddu"
              maxLength={100}
            />
          </div>

          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={values.isDeceased}
              onChange={(e) =>
                setValues({ ...values, isDeceased: e.target.checked })
              }
              className="rounded border-slate-300"
            />
            <span>🕯️ Deceased</span>
          </label>

          {serverError && (
            <div className="text-sm text-red-600 bg-red-50 p-2 rounded border border-red-200">
              {serverError}
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={busy}>
            {busy ? "Saving…" : editingPerson ? "Save" : "Add"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}