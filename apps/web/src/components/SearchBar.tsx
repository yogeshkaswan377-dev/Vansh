import { useEffect, useMemo, useState } from "react";
import Fuse from "fuse.js";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import type { PersonDTO } from "@vansh/shared-types";

interface Props {
  persons: PersonDTO[];
  onSelect: (personId: string) => void;
}

export function SearchBar({ persons, onSelect }: Props) {
  const [query, setQuery] = useState("");
  const [debounced, setDebounced] = useState("");

  useEffect(() => {
    const t = setTimeout(() => setDebounced(query), 300);
    return () => clearTimeout(t);
  }, [query]);

  const fuse = useMemo(
    () =>
      new Fuse(persons, {
        keys: ["name", "nickname", "aliases"],
        threshold: 0.3,
        ignoreLocation: true,
      }),
    [persons]
  );

  const results = useMemo(() => {
    if (!debounced.trim()) return [];
    return fuse.search(debounced).slice(0, 8);
  }, [fuse, debounced]);

  return (
    <div className="relative w-72">
      <Search className="absolute left-2.5 top-2.5 w-4 h-4 text-slate-400" />
      <Input
        placeholder="Rishta Batao — search name…"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        className="pl-8"
      />
      {results.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-white border rounded-md shadow-lg z-50 max-h-64 overflow-y-auto">
          {results.map((r) => (
            <button
              key={r.item.id}
              onClick={() => {
                onSelect(r.item.id);
                setQuery("");
              }}
              className="w-full text-left px-3 py-2 hover:bg-slate-50 flex items-center justify-between"
            >
              <span className="text-sm font-medium">{r.item.name}</span>
              {r.item.nickname && (
                <span className="text-xs text-muted-foreground">
                  {r.item.nickname}
                </span>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}