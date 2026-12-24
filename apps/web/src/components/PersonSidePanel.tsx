import { useMemo, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  X,
  Edit,
  Trash2,
  Heart,
  Baby,
  UserPlus,
  Users,
  Camera,
  Loader2,
  Clock,
} from "lucide-react";
import imageCompression from "browser-image-compression";
import { Button } from "@/components/ui/button";
import { calculateRelation } from "@vansh/relation-engine";
import type { PersonDTO, PersonGraphNode } from "@vansh/shared-types";
import { uploadPersonPhotoApi } from "@/lib/api";

const MAX_COMPRESSED_KB = 500;

interface Props {
  treeId: string;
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
  onShowTimeline: (id: string) => void;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return ((parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? "")).toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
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
  treeId,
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
  onShowTimeline,
}: Props) {
  const qc = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const relation = useMemo(() => {
    if (!person || !selfId || person.id === selfId) return null;
    const nodes = allPersons.map(toGraphNode);
    return calculateRelation({
      selfId,
      targetId: person.id,
      persons: nodes,
    });
  }, [person, selfId, allPersons]);

  async function handlePhotoSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !person) return;
    setUploadError(null);
    setIsUploading(true);
    try {
      const compressed = await imageCompression(file, {
        maxSizeMB: MAX_COMPRESSED_KB / 1024,
        maxWidthOrHeight: 800,
        useWebWorker: true,
      });
      await uploadPersonPhotoApi(treeId, person.id, compressed);
      await qc.invalidateQueries({ queryKey: ["persons", treeId] });
    } catch (err) {
      console.error("[PersonSidePanel] Photo upload failed:", err);
      setUploadError("Photo upload fail ho gaya. Dobara try karo.");
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  if (!person) return null;
  const isSelf = person.id === selfId;
  const initials = getInitials(person.name);

  return (
    <>
      {/* Mobile backdrop — click karke close */}
      <div
        className="fixed inset-0 z-40 bg-light-inverse-surface/50 md:hidden"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Panel: mobile pe fixed right drawer (full-width, max 384px) / desktop pe static 320px */}
      <aside className="fixed inset-y-0 right-0 z-50 flex h-full w-full max-w-sm flex-col border-l border-light-outline-variant bg-light-surface shadow-2xl md:static md:z-auto md:w-80 md:max-w-none md:shadow-none">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-light-outline-variant px-gutter-md py-gutter-md">
          <div className="font-label text-label-sm uppercase text-light-on-surface-variant">
            Person Details
          </div>
          <button
            onClick={onClose}
            className="p-1 text-light-on-surface-variant hover:text-light-on-surface"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 space-y-gutter-md overflow-y-auto px-gutter-md py-gutter-md">
          {/* Photo + name block */}
          <div className="flex items-start gap-gutter-md">
            <div className="relative shrink-0">
              <div className="flex h-16 w-16 items-center justify-center overflow-hidden border border-light-outline-variant bg-light-surface-container">
                {person.photoUrl ? (
                  <img
                    src={person.photoUrl}
                    alt={person.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className="font-headline text-title-lg text-light-on-surface-variant">
                    {initials}
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading}
                className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center border border-light-primary bg-light-primary text-light-on-primary disabled:opacity-50"
                aria-label="Upload photo"
              >
                {isUploading ? (
                  <Loader2 className="h-3 w-3 animate-spin" />
                ) : (
                  <Camera className="h-3 w-3" />
                )}
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handlePhotoSelect}
                className="hidden"
              />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="truncate font-headline text-title-lg text-light-on-surface">
                  {person.name}
                </span>
                {person.isDeceased && <span>🕯️</span>}
              </div>
              <div className="font-body text-body-md text-light-on-surface-variant">
                {person.gender === "M"
                  ? "Male"
                  : person.gender === "F"
                    ? "Female"
                    : "Other"}
                {person.dob && ` · ${new Date(person.dob).toLocaleDateString()}`}
              </div>
              {person.nickname && (
                <div className="font-body text-body-md italic text-light-on-surface-variant">
                  "{person.nickname}"
                </div>
              )}
              {uploadError && (
                <p className="mt-1 font-body text-label-sm text-light-error">
                  {uploadError}
                </p>
              )}
            </div>
          </div>

          {/* Relation / self / fallback */}
          {isSelf ? (
            <div className="border border-light-outline-variant bg-light-surface-container p-gutter-md">
              <div className="font-label text-label-sm uppercase text-light-primary">
                Ye aap hain
              </div>
              <p className="mt-1 font-body text-body-md text-light-on-surface-variant">
                Aapko sab rishte isi person se calculate hote hain.
              </p>
            </div>
          ) : relation ? (
            <div className="border border-light-outline-variant bg-light-surface-container-low p-gutter-md">
              <div className="font-mono text-mono-sm text-light-on-surface-variant">
                {relation.primaryPath}
              </div>
              <div className="mt-1 font-display text-headline-lg italic text-light-on-surface">
                {relation.primaryLabel}
              </div>
              <p className="mt-1 font-body text-body-md text-light-on-surface-variant">
                {relation.description}
              </p>
              <div className="mt-gutter-sm flex items-start gap-2 border-t border-light-outline-variant pt-gutter-sm">
                <span
                  className="material-symbols-outlined text-title-md text-light-primary"
                  aria-hidden="true"
                >
                  record_voice_over
                </span>
                <span className="font-body text-body-md text-light-on-surface">
                  Aap "{relation.address}" bula sakte hain
                </span>
              </div>
              {relation.confidence === "low" && (
                <div className="mt-2 font-mono text-mono-sm text-light-secondary">
                  ⚠️ DOB missing — elder/younger uncertain
                </div>
              )}
              {relation.warnings.length > 0 && (
                <div className="mt-2 font-mono text-mono-sm text-light-on-surface-variant">
                  {relation.warnings.join(" · ")}
                </div>
              )}
              {relation.alternates.length > 0 && (
                <div className="mt-gutter-sm border-t border-light-outline-variant pt-gutter-sm">
                  <div className="font-label text-label-sm uppercase text-light-on-surface-variant">
                    Alternative rishte
                  </div>
                  {relation.alternates.map((alt, i) => (
                    <div
                      key={i}
                      className="mt-1 font-body text-body-md text-light-on-surface-variant"
                    >
                      • {alt.primaryLabel} — {alt.description}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="border border-light-outline-variant bg-light-surface-container-low p-gutter-md font-body text-body-md text-light-on-surface-variant">
              Rishta calculate nahi ho paya — family connections adhure hain.
              <br />
              <span className="text-label-sm">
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

        {/* Add family member */}
        <div className="space-y-gutter-sm border-t border-light-outline-variant px-gutter-md py-gutter-md">
          <div className="font-label text-label-sm uppercase text-light-on-surface-variant">
            Add Family Member
          </div>
          <div className="grid grid-cols-2 gap-gutter-sm">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onAddSpouse(person.id)}
            >
              <Heart className="mr-1 h-3 w-3" /> Spouse
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onAddChild(person.id)}
            >
              <Baby className="mr-1 h-3 w-3" /> Child
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onAddParent(person.id, "father")}
            >
              <UserPlus className="mr-1 h-3 w-3" /> Father
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onAddParent(person.id, "mother")}
            >
              <UserPlus className="mr-1 h-3 w-3" /> Mother
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onAddSibling(person.id)}
              className="col-span-2"
            >
              <Users className="mr-1 h-3 w-3" /> Sibling
            </Button>
          </div>
        </div>

        {/* Timeline + Edit/Delete */}
        <div className="space-y-gutter-sm border-t border-light-outline-variant px-gutter-md py-gutter-md">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onShowTimeline(person.id)}
            className="w-full"
          >
            <Clock className="mr-2 h-4 w-4" /> Timeline
          </Button>
          <div className="flex gap-gutter-sm">
            <Button variant="outline" size="sm" onClick={onEdit} className="flex-1">
              <Edit className="mr-1 h-3 w-3" /> Edit
            </Button>
            <Button
              variant="destructive"
              size="sm"
              onClick={onDelete}
              className="flex-1"
            >
              <Trash2 className="mr-1 h-3 w-3" /> Delete
            </Button>
          </div>
        </div>
      </aside>
    </>
  );
}