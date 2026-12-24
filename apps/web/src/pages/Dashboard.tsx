import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Plus, TreePine } from "lucide-react";
import { useTranslation } from "react-i18next";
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
import { LanguageToggle } from "@/components/LanguageToggle";
import { authClient } from "@/lib/auth-client";

export function Dashboard() {
  const { t } = useTranslation();
  const navigate = useNavigate();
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

  const handleSignOut = async () => {
    await authClient.signOut();
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-light-surface font-body text-light-on-surface">
      <header className="border-b border-light-outline-variant bg-light-surface">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-gutter-md px-gutter-lg py-gutter-md">
          <Link to="/" className="flex items-baseline gap-gutter-xs">
            <span className="font-headline text-headline-md text-light-primary">वंश</span>
            <span className="font-label text-label-sm uppercase text-light-on-surface">
              Vansh
            </span>
          </Link>

          <div className="flex items-center gap-gutter-sm">
            <LanguageToggle />
            <Button variant="ghost" size="sm" onClick={handleSignOut}>
              Sign out
            </Button>
            <Button size="sm" onClick={() => setOpen(true)}>
              <Plus className="mr-1 h-4 w-4" />
              {t("dashboard.newTree")}
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-gutter-lg py-gutter-xl lg:px-page-margin">
        <div className="mb-gutter-lg flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm uppercase text-light-primary">
            Family Archive
          </span>
          <h1 className="font-display text-headline-lg-mobile italic text-light-on-surface lg:text-headline-lg">
            {t("dashboard.title")}
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            {t("dashboard.subtitle")}
          </p>
        </div>

        {trees && trees.length > 0 && (
          <div className="mb-gutter-lg">
            <BirthdayCard />
          </div>
        )}

        {isLoading ? (
          <div className="font-body text-body-md text-light-on-surface-variant">
            Loading…
          </div>
        ) : !trees || trees.length === 0 ? (
          <div className="flex flex-col items-center border border-light-outline-variant bg-light-surface-container-low p-12 text-center">
            <TreePine className="mb-4 h-10 w-10 text-light-outline" />
            <div className="font-headline text-title-lg text-light-on-surface">
              {t("dashboard.emptyTitle")}
            </div>
            <p className="mt-1 font-body text-body-md text-light-on-surface-variant">
              {t("dashboard.emptyDesc")}
            </p>
            <Button className="mt-6" onClick={() => setOpen(true)}>
              <Plus className="mr-1 h-4 w-4" />
              {t("dashboard.createTree")}
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-gutter-md sm:grid-cols-2 lg:grid-cols-3">
            {trees.map((tItem) => (
              <Link
                key={tItem.id}
                to={`/trees/${tItem.id}`}
                className="flex flex-col gap-gutter-sm border border-light-outline-variant bg-light-surface-container-low p-gutter-lg transition-colors hover:border-light-primary hover:bg-light-surface-container"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="font-headline text-title-md text-light-on-surface">
                    {tItem.name}
                  </div>
                  <span
                    className={`shrink-0 px-2 py-0.5 font-label text-[10px] uppercase ${tItem.role === "owner"
                        ? "bg-light-primary text-light-on-primary"
                        : tItem.role === "editor"
                          ? "bg-light-secondary text-light-on-secondary"
                          : "bg-light-surface-container-highest text-light-on-surface-variant"
                      }`}
                  >
                    {tItem.role}
                  </span>
                </div>
                {tItem.description && (
                  <p className="line-clamp-2 font-body text-body-md text-light-on-surface-variant">
                    {tItem.description}
                  </p>
                )}
                <div className="mt-auto font-mono text-mono-sm text-light-on-surface-variant">
                  {tItem.memberCount} members
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("dashboard.createDialog.title")}</DialogTitle>
          </DialogHeader>
          <div className="mt-gutter-md space-y-gutter-md">
            <div>
              <label className="font-label text-label-sm uppercase text-light-on-surface-variant">
                {t("dashboard.createDialog.name")}
              </label>
              <Input
                className="mt-1"
                placeholder={t("dashboard.createDialog.namePlaceholder")}
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={100}
              />
            </div>
            <div>
              <label className="font-label text-label-sm uppercase text-light-on-surface-variant">
                {t("dashboard.createDialog.description")}
              </label>
              <Input
                className="mt-1"
                placeholder={t("dashboard.createDialog.descriptionPlaceholder")}
                value={desc}
                onChange={(e) => setDesc(e.target.value)}
                maxLength={500}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setOpen(false)}>
              {t("dashboard.createDialog.cancel")}
            </Button>
            <Button
              onClick={handleCreate}
              disabled={!name.trim() || createMutation.isPending}
            >
              {createMutation.isPending
                ? t("dashboard.createDialog.creating")
                : t("dashboard.createDialog.create")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default Dashboard;