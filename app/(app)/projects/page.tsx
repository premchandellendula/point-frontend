"use client";

import { Suspense, useState } from "react";
import { useMe } from "@/hooks/useMe";
import {  PER_PAGE, useProjects } from "@/hooks/useProjects";
import { useProjectFilters } from "@/hooks/useProjectFilters";
import { smallPrimaryButtonClass, secondaryButtonClass } from "@/lib/styles";
import { friendlyMessage } from "@/lib/notify";
import { ProjectFilters } from "@/components/projects/ProjectFilters";
import { CreateProjectDialog } from "@/components/projects/CreateProjectDialog";
import { ProjectCard, ProjectCardSkeleton } from "@/components/projects/ProjectCard";
import { Pagination } from "@/components/common/Pagination";


function ProjectsContent() {
    const { data: me } = useMe();
    const isAdmin = me?.role === "ADMIN";
    const [creating, setCreating] = useState(false);

    const { filters, update, clear } = useProjectFilters();
    const { data, isPending, isError, error, refetch } = useProjects(filters);

    const projects = data?.data ?? [];
    const total = data?.total ?? 0;
    const hasFilters = Boolean(filters.status || filters.search || filters.tagIds?.length);

    return (
        <div className="mx-auto w-full max-w-6xl p-6">
            <header className="mb-6 flex items-center justify-between">
                <h1 className="text-2xl font-semibold text-stone-900 dark:text-stone-50">Projects</h1>
                {isAdmin && (
                    <button type="button" onClick={() => setCreating(true)} className={smallPrimaryButtonClass}>
                        New project
                    </button>
                )}
            </header>

            <ProjectFilters filters={filters} onChange={update} onClear={clear} />

            <div className="mt-6">
                {isPending ? (
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {Array.from({ length: 6 }).map((_, i) => <ProjectCardSkeleton key={i} />)}
                    </div>
                ) : isError ? (
                    <div role="alert" className="rounded-lg border border-red-300 bg-red-50 p-6 text-center dark:border-red-900 dark:bg-red-950">
                        <p className="text-sm text-red-800 dark:text-red-200">{friendlyMessage(error)}</p>
                        <button type="button" onClick={() => refetch()} className={`${secondaryButtonClass} mt-3`}>Try again</button>
                    </div>
                ) : projects.length === 0 ? (
                    <div className="rounded-lg border border-dashed border-stone-300 p-10 text-center dark:border-stone-700">
                        {hasFilters ? (
                            <>
                                <p className="font-medium text-stone-900 dark:text-stone-50">No projects match</p>
                                <button type="button" onClick={clear} className={`${secondaryButtonClass} mt-3`}>Clear filters</button>
                            </>
                        ) : (
                        <>
                            <p className="font-medium text-stone-900 dark:text-stone-50">No projects yet</p>
                            <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">
                                {isAdmin ? "Create your first project to get started." : "Ask an admin to add you to a project."}
                            </p>
                            {isAdmin && (
                                <button type="button" onClick={() => setCreating(true)} className={`${smallPrimaryButtonClass} mt-4`}>
                                    New project
                                </button>
                            )}
                        </>
                        )}
                    </div>
                ) : (
                <>
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {projects.map((p) => <ProjectCard key={p.id} project={p} isAdmin={isAdmin} />)}
                    </div>
                    <Pagination
                        page={filters.page}
                        perPage={PER_PAGE}
                        total={total}
                        onChange={(page) => update({ page })}
                    />
                </>
                )}
            </div>

            <CreateProjectDialog open={creating} onClose={() => setCreating(false)} />
        </div>
    );
}

export default function ProjectsPage() {
    return (
        <Suspense>
            <ProjectsContent />
        </Suspense>
    );
}