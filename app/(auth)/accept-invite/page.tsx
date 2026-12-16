"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { primaryButtonClass } from "@/lib/styles";
import { AcceptInviteForm } from "@/components/auth/AcceptInviteForm";

function AcceptInviteContent() {
    const router = useRouter();
    const token = useSearchParams().get("token");

    if (!token) {
        return (
            <div className="w-full max-w-md space-y-5">
                <h1 className="text-2xl font-semibold text-stone-900 dark:text-stone-50">Invalid invitation</h1>
                <p className="text-sm text-stone-600 dark:text-stone-400">This invitation link is missing its token.</p>
                <Link href="/login" className={`${primaryButtonClass} block text-center`}>Go to login</Link>
            </div>
        );
    }

    return <AcceptInviteForm token={token} onSuccess={() => router.replace("/projects")} />;
}

export default function AcceptInvitePage() {
    return (
        <Suspense>
            <AcceptInviteContent />
        </Suspense>
    );
}