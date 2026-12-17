import { meKey } from "@/lib/auth";
import { authProvider } from "@/providers/authProvider";
import { useQuery } from "@tanstack/react-query";

export function useMe() {
    return useQuery({
        queryKey: meKey,
        queryFn: authProvider.getIdentity,
        staleTime: 5 * 60_000
    })
}