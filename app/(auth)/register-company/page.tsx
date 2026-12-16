"use client";

import { RegisterCompanyForm } from "@/components/auth/RegisterCompanyForm";
import { useRouter } from "next/navigation";

export default function RegisterCompanyPage() {
    const router = useRouter();
    return <RegisterCompanyForm onSuccess={() => router.replace("/projects")} />;
}