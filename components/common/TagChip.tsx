import { Tag } from "@/lib/types";
import { Badge } from "../ui/badge";
import { X } from "lucide-react";

export function TagChip({ tag, onRemove }: { tag: Tag; onRemove?: () => void }) {
    return (
        <Badge variant={"outline"} className="gap-1.5 rounded-full font-normal">
            <span
                aria-hidden
                className="size-2 rounded-full bg-primary"
                style={tag.color ? { backgroundColor: tag.color } : undefined}
            >
                {tag.name}
                {onRemove && (
                    <button
                        type="button"
                        onClick={onRemove}
                        aria-label={`Remove ${tag.name}`}
                        className="-mr-1 rounded-full text-muted-foreground hover:text-foreground"
                    >
                        <X className="size-3" />
                    </button>
                )}
            </span>
        </Badge>
    );
}