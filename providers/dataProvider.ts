import { toQueryString } from "@/lib/queryString";
import { ApiError, ServerIssue } from "@/lib/request";
import { API_BASE } from "./api.config";

export interface Envelope<T> {
    status: { code: string; error: boolean };
    message?: string;
    result: T | null;
    count?: number | null;
}

export class HttpError extends ApiError {
    constructor(
        message: string,
        status: number,
        issues: ServerIssue[] = [],
        readonly data?: unknown,
        readonly url?: string
    ) {
        super(message, status, issues);
        this.name = "HttpError";
    }
}

export interface HttpResult<T = unknown> {
    json: Envelope<T>;
    message?: string;
}

type QueryInput = Record<string, unknown>;

interface ReactAdminListParams {
    pagination?: { page?: number; perPage?: number; nonPaginated?: boolean };
    sort?: { field?: string; order?: string } | string;
    filter?: QueryInput;
    meta?: QueryInput & { filter?: QueryInput; nonPaginated?: boolean }
}

function toQuery(params: object): string {
    const flat: QueryInput = { ...(params as QueryInput) };
    const pagination = flat.pagination as ReactAdminListParams["pagination"];
    const sort = flat.sort;
    const filter = flat.filter as QueryInput | undefined;
    const meta = flat.meta as ReactAdminListParams["meta"];
    delete flat.pagination;
    delete flat.filter;
    delete flat.meta;

    if (pagination) {
        if (pagination.nonPaginated) {
            flat.nonPaginated = "true";
        } else {
            if (pagination.page !== undefined) flat.page = pagination.page;
            if (pagination.perPage !== undefined) flat.limit = pagination.perPage;
        }
    }
    if (sort && typeof sort === "object") {
        const s = sort as { field?: string; order?: string };
        if (s.field) flat.orderBy = s.field;
        if (s.order) flat.order = s.order;
    }
    if (filter) Object.assign(flat, filter);
    if (meta) {
        for (const [key, value] of Object.entries(meta)) {
            if (key !== "filter" && key !== "nonPaginated") flat[key] = value;
        }
        if (meta.filter) Object.assign(flat, meta.filter);
        if (meta.nonPaginated) flat.nonPaginated = "true";
    }
    return toQueryString(flat);
}

function toSearchString(query: string): URLSearchParams {
    return new URLSearchParams(query.replace(/^\?/, ""));
}

export async function HttpClient<T = unknown>(
    url: string,
    options: RequestInit = {},
    cache: RequestCache = "no-cache"
): Promise<HttpResult<T>> {
    const headers = new Headers({ Accept: "application/json", ...options.headers });
    if (typeof options.body === "string" && !headers.has("Content-Type")) {
        headers.set("Content-Type", "application/json");
    }

    const send = () => fetch(`${API_BASE}${url}`, { ...options, headers, cache, credentials: "include" });

    let res: Response;
    try {
        res = await send();
    } catch {
        throw new ApiError("Could not reach the server. Check your connection and try again.", 0);
    }

    let raw: unknown = null;
    try {
        raw = await res.json();
    } catch {
        // non-JSON body
    }

    const envelope =
        raw && typeof raw === "object" && "status" in raw ? (raw as Envelope<T>) : null;

    if (res.status === 413 || res.status === 206) {
        return {
            json: envelope ?? {
                status: { code: String(res.status), error: false },
                result: null
            },
            message: envelope?.message ?? "Loaded"
        };
    }

    if (!envelope) {
        throw new HttpError(
            res.ok ? "Unexpected response from the server." : `Request failed (${res.status})`,
            res.status || 0,
            [],
            raw,
            url
        );
    }

    if (envelope.status.error) {
        throw new HttpError(
            envelope.message ?? "Something went wrong. Try again.",
            Number(envelope.status.code) || res.status || 500,
            Array.isArray(envelope.result) ? (envelope.result as ServerIssue[]) : [],
            envelope,
            url
        );
    }

    return { json: envelope, message: envelope.message };
}

export const dataProvider = {

}

export type DataProvider = typeof dataProvider;