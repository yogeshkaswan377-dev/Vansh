import { useState } from "react";
import { Link } from "react-router-dom";
import { Plus, TreePine } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { useTrees, useCreateTree } from "@/hooks/useTrees";
import { BirthdayCard } from "@/components/BirthdayCard";
import { useTranslation } from "react-i18next";
import { LanguageToggle } from "@/components/LanguageToggle";

export function Dashboard() {
  const { t } = useTranslation();
  const { data: trees, isLoading } = useTrees();
  const createMutation = useCreateTree();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [desc, setDesc] = useState("");

  const handleCreate = async () => {
    if (!name.trim()) return;
    await createMutation.mutateAsync({
      name: name.trim(),
      description: desc.trim() || undefined,
    });
    setName("");
    setDesc("");
    setOpen(false);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b bg-white px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <TreePine className="w-5 h-5 text-amber-600" />
          <span className="font-bold">Vansh</span>
        </div>
        <div className="flex items-center gap-1">
          <LanguageToggle />
          <Button size="sm" onClick={() => setOpen(true)}>
            <Plus className="w-4 h-4 mr-1" /> {t("dashboard.newTree")}
          </Button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto p-6">
        <h1 className="text-2xl font-bold mb-2">{t("dashboard.title")}</h1>
        <p className="text-muted-foreground mb-6">{t("dashboard.subtitle")}</p>

        {trees && trees.length > 0 && <BirthdayCard />}

        {isLoading ? (
          <div className="text-muted-foreground">Loading…</div>
        ) : !trees || trees.length === 0 ? (
          <div className="bg-white rounded-lg border p-12 text-center">
            <TreePine className="w-12 h-12 mx-auto text-slate-300 mb-4" />
            <div className="text-lg font-semibold mb-2">Koi tree nahi hai</div>
            <p className="text-muted-foreground mb-6">
              Apna pehla parivar tree banao
            </p>
            <Button onClick={() => setOpen(true)}>
              <Plus className="w-4 h-4 mr-1" /> Create Tree
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {trees.map((t) => (
              <Link
                key={t.id}
                to={`/trees/${t.id}`}
                className="bg-white rounded-lg border p-5 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="font-semibold truncate">{t.name}</div>
                  <span
                    className={`text-xs px-2 py-0.5 rounded capitalize ${t.role === "owner"
                      ? "bg-amber-100 text-amber-800"
                      : t.role === "editor"
                        ? "bg-blue-100 text-blue-800"
                        : "bg-slate-100 text-slate-700"
                      }`}
                  >
                    {t.role}
                  </span>
                </div>
                {t.description && (
                  <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                    {t.description}
                  </p>
                )}
                <div className="text-xs text-muted-foreground">
                  {t.memberCount} members
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>New Parivar Tree</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <label className="text-sm font-medium">Name</label>
              <Input
                placeholder="e.g., Sharma Parivar"
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={100}
              />
            </div>
            <div>
              <label className="text-sm font-medium">
                Description (optional)
              </label>
              <Input
                placeholder="e.g., Paternal side"
                value={desc}
                onChange={(e) => setDesc(e.target.value)}
                maxLength={500}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleCreate}
              disabled={!name.trim() || createMutation.isPending}
            >
              {createMutation.isPending ? "Creating…" : "Create"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default Dashboard;