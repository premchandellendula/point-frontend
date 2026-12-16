"use client";

import { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { safeNext } from "@/lib/forms";
import { LoginForm } from "@/components/auth/LoginForm";

function LoginContent() {
    const router = useRouter();
    const next = useSearchParams().get("next");
    return <LoginForm onSuccess={() => router.replace(safeNext(next) ?? "/projects")} />;
}

export default function LoginPage() {
    return (
        <Suspense>
        <LoginContent />
        </Suspense>
    );
}