import { useMemo } from "react";
import { Link } from "react-router-dom";
import { useQueries } from "@tanstack/react-query";
import { Cake } from "lucide-react";
import { Card } from "@/components/ui/card";
import { useTrees } from "@/hooks/useTrees";
import { personsApi } from "@/lib/api";
import type { PersonDTO } from "@vansh/shared-types";

interface BirthdayItem {
    treeId: string;
    treeName: string;
    personId: string;
    personName: string;
    age: number;
}

export function BirthdayCard() {
    const { data: trees } = useTrees();

    const personsQueries = useQueries({
        queries: (trees ?? []).map((tree) => ({
            queryKey: ["persons", tree.id, "none"],
            queryFn: () => personsApi.list(tree.id),
            staleTime: 10 * 60 * 1000,
            enabled: tree.memberCount > 0,
        })),
    });

    const todaysBirthdays = useMemo<BirthdayItem[]>(() => {
        if (!trees) return [];
        const today = new Date();
        const tm = today.getMonth();
        const td = today.getDate();
        const result: BirthdayItem[] = [];

        trees.forEach((tree, idx) => {
            const persons = personsQueries[idx]?.data as PersonDTO[] | undefined;
            if (!persons) return;
            persons.forEach((p) => {
                if (!p.dob) return;
                const d = new Date(p.dob);
                if (d.getMonth() === tm && d.getDate() === td) {
                    const age = today.getFullYear() - d.getFullYear();
                    result.push({
                        treeId: tree.id,
                        treeName: tree.name,
                        personId: p.id,
                        personName: p.name,
                        age,
                    });
                }
            });
        });

        return result;
    }, [trees, personsQueries]);

    if (todaysBirthdays.length === 0) return null;

    return (
        <Card className="p-4 mb-6 border-amber-200 bg-amber-50/50">
            <div className="flex items-center gap-2 mb-3">
                <Cake className="w-5 h-5 text-amber-600" />
                <h2 className="font-semibold text-amber-900">Aaj ke Birthdays 🎉</h2>
            </div>
            <ul className="space-y-1.5">
                {todaysBirthdays.map((b) => (
                    <li key={`${b.treeId}-${b.personId}`}>
                        <Link
                            to={`/trees/${b.treeId}`}
                            state={{ selectPersonId: b.personId }}
                            className="flex items-center justify-between text-sm hover:bg-amber-100/50 rounded px-2 py-1 -mx-2"
                        >
                            <span className="font-medium">
                                {b.personName}
                                <span className="text-muted-foreground font-normal">
                                    {" "}
                                    — {b.age} saal
                                </span>
                            </span>
                            <span className="text-xs text-muted-foreground">
                                {b.treeName}
                            </span>
                        </Link>
                    </li>
                ))}
            </ul>
        </Card>
    );
}