import { memo } from "react";
import { Handle, Position, type NodeProps } from "@xyflow/react";
import type { PersonDTO } from "@vansh/shared-types";
import { cn } from "@/lib/utils";

export interface PersonNodeData extends Record<string, unknown> {
  person: PersonDTO;
  isSelf: boolean;
  isSelected: boolean;
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((w) => w[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

function genderColor(gender: "M" | "F" | "O"): string {
  if (gender === "M") return "bg-blue-100 text-blue-700 border-blue-300";
  if (gender === "F") return "bg-pink-100 text-pink-700 border-pink-300";
  return "bg-purple-100 text-purple-700 border-purple-300";
}

export const PersonNode = memo(function PersonNode({
  data,
}: NodeProps) {
  const d = data as PersonNodeData;
  const { person, isSelf, isSelected } = d;

  return (
    <div
      className={cn(
        "rounded-xl border-2 bg-white shadow-sm transition-all",
        "px-3 py-2 min-w-[140px] max-w-[180px]",
        "hover:shadow-md cursor-pointer",
        isSelf && "border-amber-500 ring-2 ring-amber-400/50",
        isSelected && !isSelf && "border-slate-900",
        !isSelf && !isSelected && "border-slate-200"
      )}
    >
      <Handle
        type="target"
        position={Position.Top}
        className="!opacity-0 !pointer-events-none"
      />
      <div className="flex items-center gap-2">
        <div
          className={cn(
            "w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold border",
            genderColor(person.gender)
          )}
        >
          {getInitials(person.name)}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1">
            <div className="text-sm font-semibold truncate">
              {person.name}
            </div>
            {person.isDeceased && (
              <span title="Late" className="text-xs">
                🕯️
              </span>
            )}
          </div>
          {person.nickname && (
            <div className="text-xs text-muted-foreground truncate">
              {person.nickname}
            </div>
          )}
        </div>
      </div>
      {isSelf && (
        <div className="mt-1 text-[10px] text-amber-700 font-medium">
          Aap
        </div>
      )}
      <Handle
        type="source"
        position={Position.Bottom}
        className="!opacity-0 !pointer-events-none"
      />
    </div>
  );
});