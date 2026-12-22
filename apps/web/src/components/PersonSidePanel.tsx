import { useMemo } from "react";
import { X, Edit, Trash2, Heart, Baby, UserPlus, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { calculateRelation } from "@vansh/relation-engine";
import type { PersonDTO, PersonGraphNode } from "@vansh/shared-types";

interface Props {
  person: PersonDTO | null;
  selfId: string | null;
  allPersons: PersonDTO[];
  onClose: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onSetSelf: (id: string) => void;
  onAddSpouse: (id: string) => void;
  onAddChild: (id: string) => void;
  onAddParent: (id: string, role: "father" | "mother") => void;
  onAddSibling: (id: string) => void;
}

function toGraphNode(p: PersonDTO): PersonGraphNode {
  return {
    _id: p.id,
    name: p.name,
    gender: p.gender,
    dob: p.dob,
    fatherId: p.fatherId,
    motherId: p.motherId,
    spouseIds: p.spouseIds,
    isDeceased: p.isDeceased,
  };
}

export function PersonSidePanel({
  person,
  selfId,
  allPersons,
  onClose,
  onEdit,
  onDelete,
  onSetSelf,
  onAddSpouse,
  onAddChild,
  onAddParent,
  onAddSibling,
}: Props) {
  const relation = useMemo(() => {
    if (!person || !selfId || person.id === selfId) return null;
    const nodes = allPersons.map(toGraphNode);
    return calculateRelation({
      selfId,
      targetId: person.id,
      persons: nodes,
    });
  }, [person, selfId, allPersons]);

  if (!person) return null;

  const isSelf = person.id === selfId;

  return (
    <div className="w-80 border-l bg-white h-full flex flex-col">
      <div className="flex items-center justify-between p-4 border-b">
        <div className="font-semibold">Person Details</div>
        <button
          onClick={onClose}
          className="p-1 rounded hover:bg-slate-100"
          aria-label="Close"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        <div>
          <div className="text-lg font-bold flex items-center gap-2">
            {person.name}
            {person.isDeceased && <span>🕯️</span>}
          </div>
          <div className="text-sm text-muted-foreground">
            {person.gender === "M"
              ? "Male"
              : person.gender === "F"
                ? "Female"
                : "Other"}
            {person.dob && ` · ${new Date(person.dob).toLocaleDateString()}`}
          </div>
          {person.nickname && (
            <div className="text-sm text-muted-foreground">
              "{person.nickname}"
            </div>
          )}
        </div>

        {isSelf ? (
          <div className="bg-amber-50 border border-amber-200 rounded p-3">
            <div className="text-sm font-medium text-amber-900">
              Ye aap hain
            </div>
            <p className="text-xs text-amber-700 mt-1">
              Aapko sab rishte isi person se calculate hote hain.
            </p>
          </div>
        ) : relation ? (
          <div className="bg-slate-50 rounded p-3 space-y-2">
            <div className="text-2xl font-bold text-slate-900">
              {relation.primaryLabel}
            </div>
            <p className="text-sm text-slate-600">{relation.description}</p>
            <div className="text-sm font-medium text-amber-700">
              Aap "{relation.address}" bula sakte hain
            </div>
            {relation.confidence === "low" && (
              <div className="text-xs text-amber-600">
                ⚠️ DOB missing — elder/younger uncertain
              </div>
            )}
            {relation.warnings.length > 0 && (
              <div className="text-xs text-slate-500">
                {relation.warnings.join(" · ")}
              </div>
            )}
            {relation.alternates.length > 0 && (
              <div className="pt-2 border-t border-slate-200">
                <div className="text-xs font-medium text-slate-500 mb-1">
                  Alternative rishte:
                </div>
                {relation.alternates.map((alt, i) => (
                  <div key={i} className="text-xs text-slate-600">
                    • {alt.primaryLabel} — {alt.description}
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="bg-slate-50 rounded p-3 text-sm text-slate-600">
            Rishta calculate nahi ho paya — family connections adhure hain.
            <br />
            <span className="text-xs text-slate-500">
              Tip: "Add Spouse/Child/Parent" buttons use karo ya Edit me
              relationship select karo.
            </span>
          </div>
        )}

        {!isSelf && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => onSetSelf(person.id)}
            className="w-full"
          >
            "Ye main hoon" set karo
          </Button>
        )}
      </div>

      {/* Quick actions — add family members related to this person */}
      <div className="p-4 border-t space-y-2">
        <div className="text-xs font-semibold text-muted-foreground">
          Add Family Member
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onAddSpouse(person.id)}
          >
            <Heart className="w-3 h-3 mr-1" /> Spouse
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onAddChild(person.id)}
          >
            <Baby className="w-3 h-3 mr-1" /> Child
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onAddParent(person.id, "father")}
          >
            <UserPlus className="w-3 h-3 mr-1" /> Father
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onAddParent(person.id, "mother")}
          >
            <UserPlus className="w-3 h-3 mr-1" /> Mother
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onAddSibling(person.id)}
            className="col-span-2"
          >
            <Users className="w-3 h-3 mr-1" /> Sibling
          </Button>
        </div>
      </div>

      <div className="p-4 border-t flex gap-2">
        <Button variant="outline" size="sm" onClick={onEdit} className="flex-1">
          <Edit className="w-3 h-3 mr-1" /> Edit
        </Button>
        <Button
          variant="destructive"
          size="sm"
          onClick={onDelete}
          className="flex-1"
        >
          <Trash2 className="w-3 h-3 mr-1" /> Delete
        </Button>
      </div>
    </div>
  );
}