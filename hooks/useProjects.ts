import { CreateProjectBody, Project, ProjectStatus, Tag } from "@/lib/types";
import { dataProvider } from "@/providers/dataProvider";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export const PROJECT_PER_PAGE = 12;

export interface ProjectFilters {
    page: number;
    status?: ProjectStatus;
    search?: string;
    tagIds?: string[];
}

export const PER_PAGE = 12;

export function useProjects(f: ProjectFilters) {
    return useQuery({
        queryKey: ["projects", f],
        queryFn: () =>
            dataProvider.getList<Project>("projects", {
                pagination: { page: f.page, perPAge: PER_PAGE },
                filter: {
                    status: f.status,
                    search: f.search || undefined,
                    tagsIds: f.tagIds?.length ? f.tagIds.join(",") : undefined
                }
            }),
        placeholderData: keepPreviousData,
    })
}

export function useCreateProject() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (data: CreateProjectBody) => dataProvider.create<{ id: string }>("projects", { data }),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ["projects"] })
    })
}

export function useArchiveProject(){
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (id: string) => dataProvider.archiveProject(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ["projects"]})
    })
}

export function useUnarchiveProject() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (id: string) => dataProvider.unarchiveProject(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ["projects"]})
    })
}


export function useTags() {
    return useQuery({
        queryKey: ["tags"],
        queryFn: () => dataProvider.getList<Tag>("tags"),
        staleTime: 5 * 60_000,
    });
}