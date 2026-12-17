import { ProjectStatus } from "@/lib/types";

const STYLES: Record<ProjectStatus, { label: string; cls: string }> = {
    ACTIVE: { label: "Active", cls: "bg-emarald-100 text-emarald-800 dark:bg-emarald-950 dark:text-emarald-300"},
    ON_HOLD: { label: "On hold", cls: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300" },
    COMPLETED: { label: "Completed", cls: "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300" },
    ARCHIVED: { label: "Archived", cls: "bg-stone-200 text-stone-700 dark:bg-stone-800 dark:text-stone-300" }
}

export function ProjectStatusBadge({ status }: { status: ProjectStatus }){
    const s = STYLES[status];
    return <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${s.cls}`}>{s.label}</span>
}