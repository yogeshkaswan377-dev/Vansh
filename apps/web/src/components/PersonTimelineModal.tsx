import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import type { PersonDTO } from "@vansh/shared-types";

interface PersonTimelineModalProps {
    person: PersonDTO | null;
    allPersons: PersonDTO[];
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

interface TimelineEvent {
    date: Date | null;
    icon: string;
    label: string;
    description: string;
}

function formatDate(d: Date): string {
    return d.toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
    });
}

function buildTimeline(
    person: PersonDTO,
    allPersons: PersonDTO[],
): TimelineEvent[] {
    const events: TimelineEvent[] = [];

    if (person.dob) {
        const dob = new Date(person.dob);
        events.push({
            date: dob,
            icon: "👶",
            label: "Janam",
            description: `${person.name} paida hue (${formatDate(dob)})`,
        });
    }

    person.spouseIds.forEach((spouseId) => {
        const spouse = allPersons.find((p) => p.id === spouseId);
        if (spouse) {
            events.push({
                date: null,
                icon: "💍",
                label: "Vivah",
                description: `Shaadi: ${spouse.name}`,
            });
        }
    });

    const children = allPersons.filter(
        (p) => p.fatherId === person.id || p.motherId === person.id,
    );
    children.forEach((child) => {
        const childWord =
            child.gender === "M" ? "Beta" : child.gender === "F" ? "Beti" : "Bachcha";
        const dob = child.dob ? new Date(child.dob) : null;
        events.push({
            date: dob,
            icon: "🌱",
            label: `${childWord} ka janam`,
            description: dob
                ? `${child.name} paida hue (${formatDate(dob)})`
                : `${child.name} — janam tarikh nahi hai`,
        });
    });

    if (person.isDeceased) {
        events.push({
            date: null,
            icon: "🕯️",
            label: "Swargwas",
            description: `${person.name} ab is duniya mein nahi hain`,
        });
    }

    events.sort((a, b) => {
        if (a.date && b.date) return a.date.getTime() - b.date.getTime();
        if (a.date) return -1;
        if (b.date) return 1;
        return 0;
    });

    return events;
}

export function PersonTimelineModal({
    person,
    allPersons,
    open,
    onOpenChange,
}: PersonTimelineModalProps) {
    if (!person) return null;

    const events = buildTimeline(person, allPersons);

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-lg">
                <DialogHeader>
                    <DialogTitle>{person.name} — Timeline</DialogTitle>
                    <DialogDescription>
                        Is vyakti se judi mukhya ghatnayein, samay ke kram mein
                    </DialogDescription>
                </DialogHeader>

                <div className="max-h-[400px] overflow-y-auto py-2">
                    {events.length === 0 ? (
                        <p className="text-sm text-muted-foreground py-4 text-center">
                            Koi timeline event nahi hai — DOB, spouse, ya children add karo.
                        </p>
                    ) : (
                        <ol className="relative border-l-2 border-slate-200 ml-3 space-y-4">
                            {events.map((event, i) => (
                                <li key={i} className="ml-6 relative">
                                    <span className="absolute -left-[35px] top-0 w-6 h-6 rounded-full bg-white border-2 border-primary flex items-center justify-center text-xs">
                                        {event.icon}
                                    </span>
                                    <div className="text-xs text-muted-foreground">
                                        {event.date ? formatDate(event.date) : "Tarikh nahi hai"}
                                    </div>
                                    <div className="text-sm font-medium">{event.label}</div>
                                    <div className="text-sm text-muted-foreground">
                                        {event.description}
                                    </div>
                                </li>
                            ))}
                        </ol>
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