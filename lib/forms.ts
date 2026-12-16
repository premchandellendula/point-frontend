import type { ServerIssue } from "@/lib/request";

export type FieldErrors<F extends string> = Partial<Record<F, string>>;

export function issuesToFieldErrors<F extends string>(
    issues: ServerIssue[] = [],
    fields: readonly F[],
): FieldErrors<F> {
    const out: FieldErrors<F> = {};
    for (const issue of issues) {
        const key = issue.path[0] as F | undefined;
        if (key && fields.includes(key) && !out[key]) out[key] = issue.message;
    }
    return out;
}

// only allow paths inside this site
export const safeNext = (n: string | null) =>
    n && n.startsWith("/") && !n.startsWith("//") ? n : null;