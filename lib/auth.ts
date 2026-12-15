import { useQuery } from "@tanstack/react-query";
import { ApiError, request } from "./request";

export type Role = "ADMIN" | "PROJECT_OWNER" | "EMPLOYEE";

export interface Me {
    id: string;
    fullName: string;
    email: string;
    role: Role;
    jobTitle: string;
}

export const meKey = ["me"] as const;

export function useMe() {
    return useQuery<Me | null, ApiError>({
        queryKey: meKey,
        queryFn: async () => {
            try {
                return await request("/users/me")
            } catch (error) {
                if(error instanceof ApiError && error.status === 401) return null;
                throw error;
            }
        },
        staleTime: 5 * 60_000
    })
}