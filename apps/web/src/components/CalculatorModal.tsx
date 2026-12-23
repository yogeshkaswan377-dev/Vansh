import { useEffect, useMemo, useState } from "react";
import { calculateRelation, type RelationResult } from "@vansh/relation-engine";
import { usePersons } from "@/hooks/usePersons";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

interface CalculatorModalProps {
    treeId: string;
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

export function CalculatorModal({
    treeId,
    open,
    onOpenChange,
}: CalculatorModalProps) {
    const { data: persons, isLoading } = usePersons(treeId);
    const [personAId, setPersonAId] = useState<string>("");
    const [personBId, setPersonBId] = useState<string>("");

    useEffect(() => {
        if (!open) {
            setPersonAId("");
            setPersonBId("");
        }
    }, [open]);

    const result: RelationResult | null = useMemo(() => {
        if (!personAId || !personBId || !persons || personAId === personBId) {
            return null;
        }
        const graphNodes = persons.map((p) => ({
            _id: p.id, // ← PersonDTO.id → PersonGraphNode._id
            name: p.name,
            gender: p.gender,
            dob: p.dob ?? undefined,
            fatherId: p.fatherId ?? undefined,
            motherId: p.motherId ?? undefined,
            spouseIds: p.spouseIds ?? [],
            isDeceased: p.isDeceased ?? false,
        }));
        return calculateRelation({
            selfId: personAId,
            targetId: personBId,
            persons: graphNodes,
        });
    }, [personAId, personBId, persons]);

    const personA = persons?.find((p) => p.id === personAId);
    const personB = persons?.find((p) => p.id === personBId);

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-lg">
                <DialogHeader>
                    <DialogTitle>Do logo ka rishta</DialogTitle>
                    <DialogDescription>
                        Do family members chunno — app batayega ki ek dusre ko kya lagte hain
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-4 pt-2">
                    <div className="grid grid-cols-1 gap-3">
                        <div>
                            <Label htmlFor="calc-personA">Pehla vyakti</Label>
                            <select
                                id="calc-personA"
                                value={personAId}
                                onChange={(e) => setPersonAId(e.target.value)}
                                className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                disabled={isLoading}
                            >
                                <option value="">— Chunno —</option>
                                {persons
                                    ?.filter((p) => p.id !== personBId)
                                    .map((p) => (
                                        <option key={p.id} value={p.id}>
                                            {p.name}
                                        </option>
                                    ))}
                            </select>
                        </div>

                        <div>
                            <Label htmlFor="calc-personB">Doosra vyakti</Label>
                            <select
                                id="calc-personB"
                                value={personBId}
                                onChange={(e) => setPersonBId(e.target.value)}
                                className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                disabled={isLoading}
                            >
                                <option value="">— Chunno —</option>
                                {persons
                                    ?.filter((p) => p.id !== personAId)
                                    .map((p) => (
                                        <option key={p.id} value={p.id}>
                                            {p.name}
                                        </option>
                                    ))}
                            </select>
                        </div>
                    </div>

                    {personA && personB && personAId !== personBId && (
                        <div className="rounded-lg border bg-muted/30 p-4">
                            {result ? (
                                <>
                                    <p className="text-base font-semibold leading-snug">
                                        <strong>{personB.name}</strong> — {personA.name} ko{" "}
                                        <span className="text-primary">{result.primaryLabel}</span>{" "}
                                        lagte hain
                                    </p>
                                    {result.description && (
                                        <p className="mt-1 text-sm text-muted-foreground">
                                            {result.description}
                                        </p>
                                    )}
                                    {result.address && (
                                        <p className="mt-2 text-sm">
                                            Aap{" "}
                                            <span className="font-medium">"{result.address}"</span>{" "}
                                            bula sakte hain
                                        </p>
                                    )}
                                    {result.confidence === "low" && (
                                        <p className="mt-2 text-xs text-amber-600">
                                            ⚠️ DOB missing hai — elder/younger ka faisla uncertain hai
                                        </p>
                                    )}
                                    {result.alternates.length > 0 && (
                                        <div className="mt-3 border-t pt-2">
                                            <p className="text-xs text-muted-foreground mb-1">
                                                Aur bhi rishtey:
                                            </p>
                                            <ul className="text-xs space-y-1">
                                                {result.alternates.slice(0, 3).map((alt, i) => (
                                                    <li key={i}>
                                                        {alt.primaryLabel} — {alt.description}
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}
                                </>
                            ) : (
                                <p className="text-sm text-muted-foreground">
                                    In dono ke beech koi seedha rishta nahi mila
                                </p>
                            )}
                        </div>
                    )}
                </div>

                <div className="flex justify-end pt-2">
                    <Button variant="outline" onClick={() => onOpenChange(false)}>
                        Band karo
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}