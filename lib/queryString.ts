export function toQueryString(params: object): string {
    const search = new URLSearchParams();

    for (const [key, value] of Object.entries(params as Record<string, unknown>)) {
        if (value === undefined || value === null || value === "") continue;
        if (Array.isArray(value)) {
            if(value.length === 0) continue;
            search.set(key, value.join(","));
        } else {
            search.set(key, String(value));
        }
    }

    const query = search.toString();
    return query ? `?${query}` : "";
}