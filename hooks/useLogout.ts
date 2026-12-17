import { authProvider } from "@/providers/authProvider";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";

export function useLogout() {
    const queryClient = useQueryClient();
    const router = useRouter();

    return useMutation({
        mutationFn: authProvider.logout,
        onSettled: () => {
            queryClient.clear();
            router.replace("/login")
        }
    })
}