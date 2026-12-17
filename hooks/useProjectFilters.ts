import { ProjectStatus } from "@/lib/types";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ProjectFilters } from "./useProjects";

const STATUSES: ProjectStatus[] = ["ACTIVE", "ON_HOLD", "COMPLETED", "ARCHIVED"];

export function useProjectFilters() {
    const router = useRouter();
    const pathname = usePathname();
    const sp = useSearchParams();

    const status = sp.get("status") as ProjectStatus | null;
    const filters: ProjectFilters = {
        page: Math.max(1, Number(sp.get("page")) || 1),
        status: status && STATUSES.includes(status) ? status : undefined,
        search: sp.get("search") ?? "",
        tagIds: sp.get("tagIds")?.split(",").filter(Boolean) ?? []
    }

    const update = (patch: Partial<{ page: number; status: string; search: string; tagIds: string[] }>) => {
        const next = new URLSearchParams(sp.toString());
        for(const [key, value] of Object.entries(patch)) {
            const empty = value === undefined || value === "" || (Array.isArray(value) && value.length === 0);
            if(empty) next.delete(key);
            else next.set(key, Array.isArray(value) ? value.join(",") : String(value));
        }
        if(!("page" in patch)) next.delete("page");
        const qs = next.toString();
        router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false })
    }

    const clear = () => router.replace(pathname, { scroll: false });

    return { filters, update, clear };
}