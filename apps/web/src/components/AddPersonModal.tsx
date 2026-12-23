import { useEffect, useState } from "react";
import { z } from "zod";
import { X, AlertTriangle } from "lucide-react";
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
  fatherId: z.string().optional(),
  motherId: z.string().optional(),
  spouseIds: z.array(z.string()).default([]),
});

type FormValues = z.infer<typeof formSchema>;

const defaultValues: FormValues = {
  name: "",
  gender: "M",
  dob: "",
  nickname: "",
  isDeceased: false,
  fatherId: "",
  motherId: "",
  spouseIds: [],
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
  const [duplicates, setDuplicates] = useState<PersonDTO[]>([]);

  const createMutation = useCreatePerson(treeId);
  const updateMutation = useUpdatePerson(treeId);

  const anchor =
    context && context.mode !== "standalone"
      ? persons.find(
        (p) =>
          "anchorPersonId" in context && p.id === context.anchorPersonId,
      )
      : null;

  const showRelationshipFields = editingPerson
    ? true
    : !context || context.mode === "standalone";

  const isParentContext = context?.mode === "add-parent";

  useEffect(() => {
    if (!open) return;
    setServerError(null);
    setErrors({});
    setDuplicates([]);

    if (editingPerson) {
      setValues({
        name: editingPerson.name,
        gender: editingPerson.gender,
        dob: editingPerson.dob ? editingPerson.dob.slice(0, 10) : "",
        nickname: editingPerson.nickname ?? "",
        isDeceased: editingPerson.isDeceased,
        fatherId: editingPerson.fatherId ?? "",
        motherId: editingPerson.motherId ?? "",
        spouseIds: editingPerson.spouseIds,
      });
      return;
    }

    const base: FormValues = { ...defaultValues };
    if (context && context.mode !== "standalone") {
      if (context.mode === "add-parent") {
        base.gender = context.parentRole === "father" ? "M" : "F";
      } else if (context.mode === "add-spouse") {
        base.gender = anchor?.gender === "M" ? "F" : "M";
      }
    }
    setValues(base);
  }, [open, editingPerson, context, anchor, persons]);

  /* Duplicate detection — advisory only. Checks:
     - name + dob (YYYY-MM-DD match)
     - name + fatherId (same father) */
  useEffect(() => {
    if (!open || editingPerson) {
      setDuplicates([]);
      return;
    }
    const nameLower = values.name.trim().toLowerCase();
    if (nameLower.length < 2) {
      setDuplicates([]);
      return;
    }
    const found = persons.filter((p) => {
      if (p.name.trim().toLowerCase() !== nameLower) return false;
      const sameDob =
        !!values.dob &&
        !!p.dob &&
        values.dob.slice(0, 10) === p.dob.slice(0, 10);
      const sameFather =
        !!values.fatherId &&
        !!p.fatherId &&
        p.fatherId === values.fatherId;
      return sameDob || sameFather;
    });
    setDuplicates(found);
  }, [values.name, values.dob, values.fatherId, persons, open, editingPerson]);

  const title = editingPerson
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

    try {
      if (editingPerson) {
        const payload = {
          name: parsed.data.name,
          gender: parsed.data.gender as Gender,
          dob: parsed.data.dob || undefined,
          nickname: parsed.data.nickname || undefined,
          isDeceased: parsed.data.isDeceased,
          fatherId: parsed.data.fatherId || null,
          motherId: parsed.data.motherId || null,
          spouseIds: parsed.data.spouseIds,
        };
        const updated = await updateMutation.mutateAsync({
          personId: editingPerson.id,
          input: payload,
        });
        onSuccess?.(updated);
        onClose();
        return;
      }

      const basePayload = {
        name: parsed.data.name,
        gender: parsed.data.gender as Gender,
        dob: parsed.data.dob || undefined,
        nickname: parsed.data.nickname || undefined,
        isDeceased: parsed.data.isDeceased,
      };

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

      if (showRelationshipFields) {
        if (parsed.data.fatherId) refs.fatherId = parsed.data.fatherId;
        if (parsed.data.motherId) refs.motherId = parsed.data.motherId;
        if (parsed.data.spouseIds.length > 0) {
          refs.spouseIds = parsed.data.spouseIds;
        }
      }

      const created = await createMutation.mutateAsync({
        ...basePayload,
        ...refs,
      });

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

  const fatherCandidates = persons.filter(
    (p) => p.gender === "M" && p.id !== editingPerson?.id,
  );
  const motherCandidates = persons.filter(
    (p) => p.gender === "F" && p.id !== editingPerson?.id,
  );
  const spouseCandidates = persons.filter(
    (p) => p.id !== editingPerson?.id && !values.spouseIds.includes(p.id),
  );

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>
            {editingPerson
              ? "Update details and relationships"
              : context && context.mode !== "standalone"
                ? "Relationship links will auto-apply on save"
                : "Add details — link relationships below (optional)"}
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

          {/* Duplicate warning — advisory, does not block submit */}
          {duplicates.length > 0 && (
            <div className="bg-amber-50 border border-amber-300 rounded-md p-2 text-xs">
              <div className="flex items-center gap-1 text-amber-900 font-medium mb-1">
                <AlertTriangle className="w-3 h-3" />
                Possible duplicate detected
              </div>
              <div className="text-amber-800">
                {duplicates.map((d, i) => (
                  <div key={d.id}>
                    • {d.name}
                    {d.dob ? ` (${d.dob.slice(0, 10)})` : ""}
                    {i < duplicates.length - 1 ? "," : ""}
                  </div>
                ))}
              </div>
              <div className="text-amber-700 mt-1 italic">
                Same name + DOB or same father. Confirm it's a different person
                before adding.
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Gender</Label>
              <select
                className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm disabled:opacity-60"
                value={values.gender}
                disabled={isParentContext}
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

          {showRelationshipFields && (
            <div className="border-t pt-3 space-y-3">
              <div className="text-sm font-semibold">Relationships</div>

              <div>
                <Label>Father</Label>
                <select
                  className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
                  value={values.fatherId ?? ""}
                  onChange={(e) =>
                    setValues({ ...values, fatherId: e.target.value })
                  }
                >
                  <option value="">— None —</option>
                  {fatherCandidates.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                      {p.nickname ? ` (${p.nickname})` : ""}
                    </option>
                  ))}
                </select>
                {fatherCandidates.length === 0 && (
                  <p className="text-xs text-muted-foreground mt-1">
                    No male members yet
                  </p>
                )}
              </div>

              <div>
                <Label>Mother</Label>
                <select
                  className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
                  value={values.motherId ?? ""}
                  onChange={(e) =>
                    setValues({ ...values, motherId: e.target.value })
                  }
                >
                  <option value="">— None —</option>
                  {motherCandidates.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                      {p.nickname ? ` (${p.nickname})` : ""}
                    </option>
                  ))}
                </select>
                {motherCandidates.length === 0 && (
                  <p className="text-xs text-muted-foreground mt-1">
                    No female members yet
                  </p>
                )}
              </div>

              <div>
                <Label>Spouse(s)</Label>
                <div className="space-y-1">
                  {values.spouseIds.map((sid) => {
                    const sp = persons.find((p) => p.id === sid);
                    if (!sp) return null;
                    return (
                      <div
                        key={sid}
                        className="flex items-center justify-between bg-slate-50 rounded px-2 py-1 text-sm"
                      >
                        <span>♥ {sp.name}</span>
                        <button
                          type="button"
                          onClick={() =>
                            setValues({
                              ...values,
                              spouseIds: values.spouseIds.filter(
                                (id) => id !== sid,
                              ),
                            })
                          }
                          className="text-slate-400 hover:text-red-600"
                          aria-label="Remove spouse"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    );
                  })}
                  {spouseCandidates.length > 0 && (
                    <select
                      className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
                      value=""
                      onChange={(e) => {
                        if (e.target.value) {
                          setValues({
                            ...values,
                            spouseIds: [...values.spouseIds, e.target.value],
                          });
                        }
                      }}
                    >
                      <option value="">+ Add spouse…</option>
                      {spouseCandidates.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              </div>
            </div>
          )}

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