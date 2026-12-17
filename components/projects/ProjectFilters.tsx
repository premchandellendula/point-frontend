import { useDebounce } from "@/hooks/useDebounce";
import { ProjectFilters as Filters, useTags } from "@/hooks/useProjects";
import { inputClass } from "@/lib/styles";
import { useEffect, useState } from "react";
import { TagChip } from "../common/TagChip";

interface Props {
    filters: Filters;
    onChange: (patch: Partial<{ status: string; search: string; tagIds: string[] }>) => void;
    onClear: () => void;
}

const STATUS_OPTIONS = [
    { value: "", label: "All (expect archived)" },
    { value: "ACTIVE", label: "Active" },
    { value: "ON_HOLD", label: "On hold" },
    { value: "COMPLETED", label: "Completed" },
    { value: "ARCHIVED", label: "Archived" },
];

export function ProjectFilters({ filters, onChange, onClear }: Props){
    const { data: tagData } = useTags();
    const tags = tagData?.data ?? [];

    const [text, setText] = useState(filters.search ?? "");
    const [prevSearch, setPrevSearch] = useState(filters.search ?? "");
    const debounced = useDebounce(text, 300);
    useEffect(() => {
        if (debounced !== (filters.search ?? "")) onChange({ search: debounced });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [debounced]);

    if ((filters.search ?? "") !== prevSearch) {
        setPrevSearch(filters.search ?? "");
        if (!filters.search) setText("");
    }

    const selectedTags = tags.filter((t) => filters.tagIds?.includes(t.id));
    const toggleTag = (id: string) => {
        const current = filters.tagIds ?? [];
        onChange({ tagIds: current.includes(id) ? current.filter((x) => x !== id): [...current, id] });
    }

    const active = Boolean(filters.status || filters.search || filters.tagIds?.length);


    return (
        <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-3">
                <input 
                    type="search" 
                    aria-label="Search projects"
                    placeholder="Search projects..."
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    className={`${inputClass} mt-0! max-w-xs`}
                />

                <select 
                    aria-label="Status"
                    value={filters.status ?? ""}
                    onChange={(e) => onChange({ status: e.target.value })}
                    className={`${inputClass} mt-0! w-auto`}
                >
                    {STATUS_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>

                <details className="relative">
                    <summary className={`${inputClass} !mt-0 w-auto cursor-pointer list-none select-none`}>
                        Tags{filters.tagIds?.length ? ` (${filters.tagIds.length})` : ""}
                    </summary>
                    <div className="absolute z-20 mt-1 max-h-64 w-56 overflow-auto rounded-md border border-stone-200 bg-white p-2 shadow-lg dark:border-stone-700 dark:bg-stone-900">
                        {tags.length === 0 && <p className="p-2 text-sm text-stone-500">No tags yet</p>}
                        {tags.map((t) => (
                            <label key={t.id} className="flex cursor-pointer items-center gap-2 rounded px-2 py-1.5 text-sm hover:bg-stone-100 dark:hover:bg-stone-800">
                                <input
                                    type="checkbox"
                                    checked={filters.tagIds?.includes(t.id) ?? false}
                                    onChange={() => toggleTag(t.id)}
                                    className="accent-purple-700"
                                />
                                {t.name}
                            </label>
                        ))}
                    </div>
                </details>
            </div>
            {active && (
                <div className="flex flex-wrap items-center gap-2">
                    {filters.status && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-purple-100 px-2.5 py-0.5 text-xs font-medium text-purple-800 dark:bg-purple-950 dark:text-purple-300">
                            {STATUS_OPTIONS.find((o) => o.value === filters.status)?.label}
                            <button type="button" aria-label="Remove status filter" onClick={() => onChange({ status: "" })}>✕</button>
                        </span>
                    )}
                    {filters.search && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-purple-100 px-2.5 py-0.5 text-xs font-medium text-purple-800 dark:bg-purple-950 dark:text-purple-300">
                            “{filters.search}”
                            <button type="button" aria-label="Remove search" onClick={() => onChange({ search: "" })}>✕</button>
                        </span>
                    )}
                    {selectedTags.map((t) => <TagChip key={t.id} tag={t} onRemove={() => toggleTag(t.id)} />)}
                    <button type="button" onClick={onClear} className="text-xs font-medium text-purple-700 hover:underline dark:text-purple-400">
                        Clear all
                    </button>
                </div>
            )}
        </div>
    )
}