"use client";

import { useMe } from "@/hooks/useMe";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";

export default function AppLayout({ children }: { children: React.ReactNode }) {
    const { data: me, isPending } = useMe();
    const router = useRouter();
    const pathname = usePathname();

    useEffect(() => {
        if(!isPending && !me) router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    }, [isPending, me, router, pathname]);

    if(isPending || !me) return <div className="min-h-screen" />

    return (
        <div className="min-h-screen">{children}</div>
    )
}