import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "../ui/button";

interface Props {
    page: number;
    perPage: number;
    total: number;
    onChange: (page: number) => void;
}

export function Pagination({ page, perPage, total, onChange}: Props) {
    const pages = Math.max(1, Math.ceil(total / perPage));
    if(pages <= 1) return null;

    return (
        <nav aria-label="Pagination" className="mt-6 flex items-center justify-between text-sm text-muted-foreground">
            <span>Page {page} of {pages}</span>
            <div className="flex gap-2">
                <Button variant={"outline"} size={"sm"} disabled={page <= 1} onClick={() => onChange(page - 1)}>
                    <ChevronLeft className="size-4" /> Prev
                </Button>
                <Button variant={"outline"} size={"sm"} disabled={page >= pages} onClick={() => onChange(page + 1)}>
                    <ChevronRight className="size-4" /> Next
                </Button>
            </div>
        </nav>
    )
}