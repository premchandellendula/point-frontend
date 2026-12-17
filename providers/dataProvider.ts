import { toQueryString } from "@/lib/queryString";
import { ApiError, ServerIssue } from "@/lib/request";
import { API_BASE } from "./api.config";
import { Project } from "@/lib/types";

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
            if (pagination.perPage !== undefined) flat.count = pagination.perPage;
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

    let refreshing: Promise<boolean> | null = null;
    const refreshSession = () => (refreshing ??= fetch(`${API_BASE}/users/refresh`, { method: "POST", credentials: "include" })
        .then((r) => r.ok)
        .catch(() => false)
        .finally(() => { refreshing = null }));
    
    const AUTH_PATHS = ["/users/login", "/users/refresh", "/users/logout", "/companies", "/invitations/accept"];

    const send = () => fetch(`${API_BASE}${url}`, { ...options, headers, cache, credentials: "include" });

    let res: Response;
    try {
        res = await send();
        if (res.status === 401 && !AUTH_PATHS.some((p) => url.startsWith(p)) && (await refreshSession())) {
            res = await send();
        }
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

const call = async <T>(method: "POST" | "PATCH" | "PUT" | "DELETE", path: string, data?: object) => {
    const { json } = await HttpClient<T>(`/${path}`, {
        method,
        ...(data && { body: JSON.stringify(data) }),
    });
    return { data: json.result as T, message: json.message, status: json.status };
}

export const dataProvider = {
    getList: async <T = unknown>(
        resource: string,
        params: object = {}
    ): Promise<{ data: T[]; total: number }> => {
        const { json } = await HttpClient<T[]>(`/${resource}${toQuery(params)}`);
        const items = json.result ?? [];
        return { data: items, total: json.count ?? items.length };
    },

    getOne: async <T = unknown>(
        resource: string,
        id: number | string,
        params: QueryInput = {}
    ) => {
        const { json } = await HttpClient<T>(`/${resource}/${id}${toQueryString(params)}`);
        return { data: json.result as T };
    },

    getMany: async <T = unknown>(
        resource: string,
        params: QueryInput & { ids: Array<number | string> }
    ) => {
        const { ids, ...rest } = params;
        const search = toSearchString(toQuery(rest));
        for (const id of ids) search.append("id", String(id));
        search.set("nonPaginated", "true");
        const { json } = await HttpClient<T[]>(`/${resource}?${search.toString()}`);
        return { data: json.result ?? [] };
    },

    create: async <T = { id: number | string }>(
        resource: string,
        params: { data: object }
    ) => {
        const { json } = await HttpClient<{ id?: number | string } | number | string>(
            `/${resource}`,
            { method: "POST", body: JSON.stringify(params.data) }
        );
        const created = json.result;
        const id =
            (typeof created === "object" && created !== null ? created.id : created) ??
            (params.data as { id?: number | string }).id;
        return {
            data: { ...(params.data as object), id } as T & { id?: number | string },
            message: json.message,
            status: json.status,
            result: created
        };
    },

    update: async (resource: string, params: { id: number | string; data: object }) => {
        const { json } = await HttpClient(`/${resource}/${params.id}`, {
            method: "PATCH",
            body: JSON.stringify(params.data)
        });
        return {
            data: { ...(params.data as object), id: params.id },
            message: json.message,
            status: json.status,
            result: json.result
        };
    },

    delete: async (resource: string, params: { id: number | string; data?: object }) => {
        const { json } = await HttpClient(`/${resource}/${params.id}`, {
            method: "DELETE",
            body: JSON.stringify(params.data ?? {})
        });
        return { data: json.result, message: json.message, status: json.status };
    },

    archiveProject: (id: string) => call<Project>("PATCH", `projects/${id}/archive`),
    unarchiveProject: (id: string) => call<Project>("PATCH", `projects/${id}/unarchive`)

}

export type DataProvider = typeof dataProvider;