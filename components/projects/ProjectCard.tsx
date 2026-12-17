import { useArchiveProject, useUnarchiveProject } from "@/hooks/useProjects";
import { friendlyMessage } from "@/lib/notify";
import { Project } from "@/lib/types";
import Link from "next/link";
import { toast } from "sonner";
import { ProjectStatusBadge } from "./ProjectStatusBadge";
import { TagChip } from "../common/TagChip";

const fmt = (d: string | null) => d ? new Date(d).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric"}) : null;

export function ProjectCard({ project, isAdmin }: { project: Project; isAdmin: boolean }){
    const archive = useArchiveProject();
    const unarchive = useUnarchiveProject();
    const archived = project.status === "ARCHIVED";
    const busy = archive.isPending || unarchive.isPending;

    const toggleArchive = () =>{
        const m = archived ? unarchive : archive;
        m.mutate(project.id, {
                onSuccess: () => toast.success(archived ? "Project restored" : "Project archived"),
                onError: (e) => toast.error(friendlyMessage(e))
            }
        )
    }

    return (
        <article className="relative flex flex-col rounded-xl border border-stone-200 bg-white p-4 transition hover:border-purple-400 dark:border-stone-800 dark:bg-stone-900 dark:hover:border-purple-600">
            <div className="flex items-start justify-between gap-3">
                <Link
                    href={`/projects/${project.id}`}
                    className="font-semibold text-stone-900 after:absolute after:inset-0 after:content-['] focus-visible:outline-2 focus-visible:outline-purple-600 dark:text-stone-50"
                >
                    {project.name}
                </Link>
                <ProjectStatusBadge status={project.status} />
            </div>

            <p className="mt-2 line-clamp-2 min-h-10 text-sm text-stone-600 dark:text-stone-400">
                {project.description || "No description"}
            </p>

            {project.tags.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                    {project.tags.map((t) => <TagChip key={t.id} tag={t} />)}
                </div>
            )}

            <div className="mt-4 flex items-center justify-between border-t border-stone-100 pt-3 text-xs text-stone-50 dark:border-stone-800 dark:text-stone-400">
                <span>{project._count?.members} members · {project._count?.tasks} tasks</span>
                {fmt(project.endDate) && <span>Due {fmt(project.endDate)}</span>}
            </div>

            {isAdmin && (
                <button
                    type="button"
                    onClick={toggleArchive}
                    disabled={busy}
                    className="relative z-10 mt-3 self-start text-xs font-medium text-purple-700 hover:underline disabled:opacity-60 dark:text-purple-400"
                >
                    {archived ? "Restore" : "Archive"}
                </button>
            )}
        </article>
    )
}

export function ProjectCardSkeleton() {
    return (
        <div className="animate-pulse rounded-xl border border-stone-200 p-4 dark:border-stone-800">
            <div className="h-4 w-1/2 rounded bg-stone-300 dark:bg-stone-800" />
            <div className="mt-3 h-3 w-full rounded bg-stone-200 dark:bg-stone-800" />
            <div className="mt-2 h-3 w-2/3 rounded bg-stone-200 dark:bg-stone-800" />
            <div className="mt-6 h-3 w-1/3 rounded bg-stone-200 dark:bg-stone-800" />
        </div>
    )
}