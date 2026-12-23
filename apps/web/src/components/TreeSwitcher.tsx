import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Check, ChevronDown, Users } from "lucide-react";
import { useTrees } from "@/hooks/useTrees";
import { Button } from "@/components/ui/button";

interface TreeSwitcherProps {
    currentTreeId: string | undefined;
}

export function TreeSwitcher({ currentTreeId }: TreeSwitcherProps) {
    const [open, setOpen] = useState(false);
    const navigate = useNavigate();
    const { data: trees, isLoading } = useTrees();
    const containerRef = useRef<HTMLDivElement>(null);

    // Close on outside click
    useEffect(() => {
        if (!open) return;
        function handleClick(e: MouseEvent) {
            if (
                containerRef.current &&
                !containerRef.current.contains(e.target as Node)
            ) {
                setOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClick);
        return () => document.removeEventListener("mousedown", handleClick);
    }, [open]);

    const current = trees?.find((t) => t.id === currentTreeId);

    return (
        <div ref={containerRef} className="relative">
            <Button
                variant="outline"
                size="sm"
                onClick={() => setOpen(!open)}
                className="max-w-[200px]"
            >
                <Users className="w-4 h-4 mr-2 shrink-0" />
                <span className="truncate">
                    {isLoading ? "Loading…" : current?.name ?? "Select tree"}
                </span>
                <ChevronDown className="w-4 h-4 ml-2 shrink-0" />
            </Button>

            {open && (
                <div className="absolute top-full left-0 mt-1 z-50 bg-white border rounded-md shadow-lg min-w-[240px] max-h-[400px] overflow-y-auto">
                    {isLoading ? (
                        <div className="px-3 py-2 text-sm text-muted-foreground">
                            Loading trees…
                        </div>
                    ) : !trees || trees.length === 0 ? (
                        <div className="px-3 py-2 text-sm text-muted-foreground">
                            Koi tree nahi mila
                        </div>
                    ) : (
                        trees.map((t) => (
                            <button
                                key={t.id}
                                onClick={() => {
                                    if (t.id !== currentTreeId) {
                                        navigate(`/trees/${t.id}`);
                                    }
                                    setOpen(false);
                                }}
                                className="w-full px-3 py-2 text-sm text-left hover:bg-slate-50 flex items-center justify-between gap-2 border-b last:border-b-0"
                            >
                                <span className="flex items-center gap-2 min-w-0 flex-1">
                                    <span className="w-3 shrink-0">
                                        {t.id === currentTreeId && (
                                            <Check className="w-3 h-3 text-primary" />
                                        )}
                                    </span>
                                    <span className="truncate">{t.name}</span>
                                </span>
                                <span
                                    className={`text-xs px-1.5 py-0.5 rounded capitalize shrink-0 ${t.role === "owner"
                                            ? "bg-amber-100 text-amber-800"
                                            : t.role === "editor"
                                                ? "bg-blue-100 text-blue-800"
                                                : "bg-slate-100 text-slate-700"
                                        }`}
                                >
                                    {t.role}
                                </span>
                            </button>
                        ))
                    )}
                </div>
            )}
        </div>
    );
}