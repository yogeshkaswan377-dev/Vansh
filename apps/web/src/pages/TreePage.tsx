import { useEffect, useRef, useState } from "react";
import { useParams, useLocation, Link } from "react-router-dom";
import {
  ArrowLeft,
  UserPlus,
  Calculator as CalculatorIcon,
  Download,
  Loader2,
} from "lucide-react";
import { toPng } from "html-to-image";
import { Button } from "@/components/ui/button";
import { TreeCanvas } from "@/components/TreeCanvas";
import { AddPersonModal } from "@/components/AddPersonModal";
import { PersonSidePanel } from "@/components/PersonSidePanel";
import { PersonTimelineModal } from "@/components/PersonTimelineModal";
import { SearchBar } from "@/components/SearchBar";
import { TreeSwitcher } from "@/components/TreeSwitcher";
import { CalculatorModal } from "@/components/CalculatorModal";
import { useTree } from "@/hooks/useTrees";
import { usePersons, useDeletePerson } from "@/hooks/usePersons";
import { useSelf, rememberCurrentTree } from "@/hooks/useSelf";
import { useSession } from "@/lib/auth-client";
import { ApiClientError } from "@/lib/api";
import type { PersonDTO } from "@vansh/shared-types";
import type { AddPersonContext } from "@/components/AddPersonModal";

export function TreePage() {
  const { id: treeId } = useParams<{ id: string }>();
  const location = useLocation();
  const { data: session } = useSession();
  const userId = session?.user?.id;

  const { data: tree } = useTree(treeId);
  const { selfId, saveSelf, clearSelf, validateSelf } = useSelf(userId, treeId);
  const personsQuery = usePersons(treeId, selfId ?? undefined);
  const persons = personsQuery.data;
  const deleteMutation = useDeletePerson(treeId ?? "");

  const canvasRef = useRef<HTMLDivElement>(null);
  const [exporting, setExporting] = useState(false);

  // Seed selectedId from navigation state (e.g., birthday card click)
  const [selectedId, setSelectedId] = useState<string | null>(() => {
    const state = location.state as { selectPersonId?: string } | null;
    return state?.selectPersonId ?? null;
  });

  const [calcOpen, setCalcOpen] = useState(false);
  const [timelineOpen, setTimelineOpen] = useState(false);

  const [modalState, setModalState] = useState<{
    open: boolean;
    editing?: PersonDTO | null;
    context?: AddPersonContext;
  }>({ open: false });

  /* Reset UI state when switching trees */
  useEffect(() => {
    setSelectedId(null);
    setCalcOpen(false);
    setTimelineOpen(false);
    setModalState({ open: false, editing: null, context: undefined });
  }, [treeId]);

  /* Auto-clear invalid selfId on 400 */
  useEffect(() => {
    if (personsQuery.isError && selfId) {
      const err = personsQuery.error;
      if (err instanceof ApiClientError && err.status === 400) {
        console.warn(
          "[TreePage] Invalid selfId in localStorage — clearing:",
          selfId,
        );
        clearSelf();
        setSelectedId(null);
      }
    }
  }, [personsQuery.isError, personsQuery.error, selfId, clearSelf]);

  useEffect(() => {
    validateSelf(persons);
  }, [persons, validateSelf]);

  useEffect(() => {
    if (userId && treeId) rememberCurrentTree(userId, treeId);
  }, [userId, treeId]);

  /* Clear selection if person no longer exists */
  useEffect(() => {
    if (selectedId && persons && !persons.some((p) => p.id === selectedId)) {
      setSelectedId(null);
    }
  }, [selectedId, persons]);

  const selected =
    selectedId && persons
      ? persons.find((p) => p.id === selectedId) ?? null
      : null;

  const handleDelete = async (person: PersonDTO) => {
    if (
      !confirm(
        `Delete ${person.name}? Children's parent links & spouse refs will be cleaned.`,
      )
    )
      return;
    await deleteMutation.mutateAsync(person.id);
    if (person.id === selectedId) setSelectedId(null);
  };

  const handleExportPng = async () => {
    if (!canvasRef.current || !tree) return;
    setExporting(true);
    try {
      const dataUrl = await toPng(canvasRef.current, {
        pixelRatio: 2,
        backgroundColor: "#ffffff",
        filter: (node) => {
          if (
            node instanceof Element &&
            node.classList.contains("vansh-export-hide")
          ) {
            return false;
          }
          return true;
        },
      });
      const safeName = (tree.name || "family")
        .replace(/[^\w\d-]+/g, "_")
        .replace(/_+/g, "_")
        .slice(0, 50);
      const date = new Date().toISOString().split("T")[0];
      const link = document.createElement("a");
      link.download = `vansh-${safeName}-${date}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error("[TreePage] PNG export failed:", err);
      alert("Export fail ho gaya. Dobara try karo.");
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="h-screen flex flex-col">
      <header className="border-b border-light-outline-variant bg-light-surface px-gutter-md py-gutter-sm lg:px-gutter-lg lg:py-gutter-md">
        <div className="flex flex-wrap items-center gap-gutter-sm lg:flex-nowrap lg:gap-gutter-md">
          <Link to="/dashboard">
            <Button variant="ghost" size="sm" className="!px-gutter-sm">
              <ArrowLeft className="h-4 w-4 lg:mr-1" />
              <span className="hidden lg:inline">Trees</span>
            </Button>
          </Link>
          <TreeSwitcher currentTreeId={treeId} />
          <div className="hidden font-mono text-mono-sm text-light-on-surface-variant sm:block">
            {persons?.length ?? 0} members
          </div>

          <div className="ml-auto flex flex-wrap items-center gap-1.5 lg:gap-gutter-sm">
            {persons && (
              <div className="w-36 sm:w-44 lg:w-auto">
                <SearchBar persons={persons} onSelect={(id) => setSelectedId(id)} />
              </div>
            )}
            {persons && persons.length >= 2 && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCalcOpen(true)}
                title="Do logo ka rishta"
              >
                <CalculatorIcon className="h-4 w-4 lg:mr-1" />
                <span className="hidden lg:inline">Rishta</span>
              </Button>
            )}
            {persons && persons.length > 0 && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleExportPng}
                disabled={exporting}
              >
                {exporting ? (
                  <Loader2 className="h-4 w-4 animate-spin lg:mr-1" />
                ) : (
                  <Download className="h-4 w-4 lg:mr-1" />
                )}
                <span className="hidden sm:inline">PNG</span>
              </Button>
            )}
            <Button
              size="sm"
              onClick={() =>
                setModalState({ open: true, context: { mode: "standalone" } })
              }
            >
              <UserPlus className="h-4 w-4 lg:mr-1" />
              <span className="hidden sm:inline">Add Person</span>
            </Button>
          </div>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        <div className="relative flex-1">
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
              ref={canvasRef}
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
              "Aap kaun hain is tree me?" — ek person select karo aur "Ye main
              hoon" dabao
            </div>
          )}
        </div>

        {selected && treeId && (
          <PersonSidePanel
            treeId={treeId}
            person={selected}
            selfId={selfId}
            allPersons={persons ?? []}
            onClose={() => setSelectedId(null)}
            onEdit={() =>
              setModalState({
                open: true,
                editing: selected,
                context: undefined,
              })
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
            onShowTimeline={() => setTimelineOpen(true)}
          />
        )}
      </div>

      <AddPersonModal
        open={modalState.open}
        onClose={() =>
          setModalState({ open: false, editing: null, context: undefined })
        }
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

      {treeId && (
        <CalculatorModal
          treeId={treeId}
          open={calcOpen}
          onOpenChange={setCalcOpen}
        />
      )}

      {selected && (
        <PersonTimelineModal
          person={selected}
          allPersons={persons ?? []}
          open={timelineOpen}
          onOpenChange={setTimelineOpen}
        />
      )}
    </div>
  );
}

export default TreePage;