import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TreeCanvas } from "@/components/TreeCanvas";
import { AddPersonModal } from "@/components/AddPersonModal";
import { PersonSidePanel } from "@/components/PersonSidePanel";
import { SearchBar } from "@/components/SearchBar";
import { useTree } from "@/hooks/useTrees";
import { usePersons, useDeletePerson } from "@/hooks/usePersons";
import { useSelf, rememberCurrentTree } from "@/hooks/useSelf";
import { useSession } from "@/lib/auth-client";
import { ApiClientError } from "@/lib/api";
import type { PersonDTO } from "@vansh/shared-types";
import type { AddPersonContext } from "@/components/AddPersonModal";

export function TreePage() {
  const { id: treeId } = useParams<{ id: string }>();
  const { data: session } = useSession();
  const userId = session?.user?.id;

  const { data: tree } = useTree(treeId);
  const { selfId, saveSelf, clearSelf, validateSelf } = useSelf(userId, treeId);
  const personsQuery = usePersons(treeId, selfId ?? undefined);
  const persons = personsQuery.data;
  const deleteMutation = useDeletePerson(treeId ?? "");

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [modalState, setModalState] = useState<{
    open: boolean;
    editing?: PersonDTO | null;
    context?: AddPersonContext;
  }>({ open: false });

  /* Auto-clear invalid selfId on 400 */
  useEffect(() => {
    if (personsQuery.isError && selfId) {
      const err = personsQuery.error;
      if (err instanceof ApiClientError && err.status === 400) {
        console.warn(
          "[TreePage] Invalid selfId in localStorage — clearing:",
          selfId
        );
        clearSelf();
        setSelectedId(null);
      }
    }
  }, [personsQuery.isError, personsQuery.error, selfId, clearSelf]);

  /* Auto-clear selfId if person deleted */
  useEffect(() => {
    validateSelf(persons);
  }, [persons, validateSelf]);

  /* Remember current tree */
  useEffect(() => {
    if (userId && treeId) rememberCurrentTree(userId, treeId);
  }, [userId, treeId]);

  const selected =
    selectedId && persons
      ? persons.find((p) => p.id === selectedId) ?? null
      : null;

  const handleDelete = async (person: PersonDTO) => {
    if (
      !confirm(
        `Delete ${person.name}? Children's parent links & spouse refs will be cleaned.`
      )
    )
      return;
    await deleteMutation.mutateAsync(person.id);
    if (person.id === selectedId) setSelectedId(null);
  };

  return (
    <div className="h-screen flex flex-col">
      <header className="border-b bg-white px-4 py-3 flex items-center gap-3">
        <Link to="/dashboard">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="w-4 h-4 mr-1" /> Trees
          </Button>
        </Link>
        <div className="font-semibold">{tree?.name ?? "Loading…"}</div>
        <div className="text-xs text-muted-foreground">
          {persons?.length ?? 0} members
        </div>

        <div className="ml-auto flex items-center gap-2">
          {persons && (
            <SearchBar persons={persons} onSelect={(id) => setSelectedId(id)} />
          )}
          <Button
            size="sm"
            onClick={() =>
              setModalState({ open: true, context: { mode: "standalone" } })
            }
          >
            <UserPlus className="w-4 h-4 mr-1" /> Add Person
          </Button>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        <div className="flex-1 relative">
          {personsQuery.isLoading ? (
            <div className="h-full flex items-center justify-center text-muted-foreground">
              Loading…
            </div>
          ) : personsQuery.isError && !selfId ? (
            <div className="h-full flex flex-col items-center justify-center gap-3">
              <div className="text-red-600">Failed to load persons.</div>
              <Button size="sm" onClick={() => personsQuery.refetch()}>
                Retry
              </Button>
            </div>
          ) : persons && persons.length > 0 ? (
            <TreeCanvas
              persons={persons}
              selfId={selfId}
              selectedId={selectedId}
              onSelect={setSelectedId}
            />
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center px-4">
              <div className="text-2xl font-semibold mb-2">
                Parivar khaali hai
              </div>
              <p className="text-muted-foreground mb-6">
                Pehla member add karo — phir rishtey automatically banenge.
              </p>
              <Button
                onClick={() =>
                  setModalState({
                    open: true,
                    context: { mode: "standalone" },
                  })
                }
              >
                <UserPlus className="w-4 h-4 mr-1" /> Add First Person
              </Button>
            </div>
          )}

          {!selfId && persons && persons.length > 0 && (
            <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-amber-100 border border-amber-300 rounded-md px-4 py-2 text-sm text-amber-900 shadow">
              "Aap kaun hain is tree me?" — ek person select karo aur "Ye main hoon" dabao
            </div>
          )}
        </div>

        {selected && (
          <PersonSidePanel
            person={selected}
            selfId={selfId}
            allPersons={persons ?? []}
            onClose={() => setSelectedId(null)}
            onEdit={() =>
              setModalState({ open: true, editing: selected, context: undefined })
            }
            onDelete={() => handleDelete(selected)}
            onSetSelf={(id) => saveSelf(id)}
            onAddSpouse={(id) =>
              setModalState({
                open: true,
                editing: null,
                context: { mode: "add-spouse", anchorPersonId: id },
              })
            }
            onAddChild={(id) =>
              setModalState({
                open: true,
                editing: null,
                context: { mode: "add-child", anchorPersonId: id },
              })
            }
            onAddParent={(id, role) =>
              setModalState({
                open: true,
                editing: null,
                context: {
                  mode: "add-parent",
                  anchorPersonId: id,
                  parentRole: role,
                },
              })
            }
            onAddSibling={(id) =>
              setModalState({
                open: true,
                editing: null,
                context: { mode: "add-sibling", anchorPersonId: id },
              })
            }
          />
        )}
      </div>

      <AddPersonModal
        open={modalState.open}
        onClose={() => setModalState({ open: false, editing: null, context: undefined })}
        treeId={treeId ?? ""}
        persons={persons ?? []}
        editingPerson={modalState.editing}
        context={modalState.context}
        onSuccess={(p) => {
          if (!selfId && persons && persons.length === 0) {
            setTimeout(() => setSelectedId(p.id), 100);
          }
        }}
      />
    </div>
  );
}

export default TreePage;