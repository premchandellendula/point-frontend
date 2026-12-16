import { meKey } from "@/lib/auth";
import { FieldErrors, issuesToFieldErrors } from "@/lib/forms";
import { friendlyMessage } from "@/lib/notify";
import { ApiError, request } from "@/lib/request";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { FormEvent, useMemo, useState } from "react";
import { toast } from "sonner";
import { FormAlert } from "./FormAlert";
import { TextField } from "./TextField";
import { primaryButtonClass } from "@/lib/styles";
import { AuthFooter } from "./AuthFooter";

type Field = "fullName" | "jobTitle" | "password";
const FIELDS = ["fullName", "jobTitle", "password"] as const;

interface Props {
    token: string;
    onSuccess: () => void;
}

export function AcceptInviteForm({ token, onSuccess }: Props) {
    const queryClient = useQueryClient();
    const [values, setValues] = useState<Record<Field, string>>({ fullName: "", jobTitle: "", password: "" });
    const [clientErrors, setClientErrors] = useState<FieldErrors<Field>>({});

    const accept = useMutation<unknown, ApiError, Record<Field, string>>({
        mutationFn: async (v) => {
            const user = await request<{ email: string }>("/invitations/accept", {
                method: "POST",
                body: JSON.stringify({
                    token,
                    fullName: v.fullName,
                    password: v.password,
                    ...(v.jobTitle ? { jobTitle: v.jobTitle } : {})
                })
            });
            return request("/users/login", {
                method: "POST",
                body: JSON.stringify({ email: user.email, password: v.password })
            })
        }
    })

    const serverErrors = useMemo(() => issuesToFieldErrors(accept.error?.issues, FIELDS), [accept.error]);
    const errors = { ...serverErrors, ...clientErrors };
    const formError = accept.error && Object.keys(serverErrors).length === 0 ? friendlyMessage(accept.error) : "";

    const set = (field: Field, value: string) => {
        setValues((p) => ({ ...p, [field]: value }));
        if(clientErrors[field]) setClientErrors((p) => ({ ...p, [field]: undefined }));
        if(accept.isError) accept.reset();
    }

    const focus = (field: Field) => document.getElementById(`invite-${field}`);

    function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        if(accept.isPending) return;

        const found: FieldErrors<Field> = {};
        const name = values.fullName.trim();
        if(name.length < 3) found.fullName = "Enter your full name (at least 3 characters)";
        else if (name.length > 100) found.fullName = "Use 100 characters or fewer";
        if (values.jobTitle.trim().length > 100) found.jobTitle = "Use 100 characters or fewer";
        if (values.password.length < 8) found.password = "Use at least 8 characters";
        else if (values.password.length > 64) found.password = "Use 64 characters or fewer";
        setClientErrors(found);
        const first = FIELDS.find((f) => found[f]);
        if (first) return focus(first);

        accept.mutate(
            { fullName: name, jobTitle: values.jobTitle.trim(), password: values.password },
            {
                onSuccess: async () => {
                    await queryClient.invalidateQueries({ queryKey: meKey });
                    toast.success("Welcome to the team");
                    onSuccess();
                }
            }
        )
    }

    return (
        <form onSubmit={handleSubmit} noValidate className="w-full max-w-md space-y-5">
            <div>
                <h1 className="text-2xl font-semibold text-stone-900 dark:text-stone-50">Join your team</h1>
                <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">
                    You&apos;ve been invited. Set up your account to get started.
                </p>
            </div>
            <FormAlert message={formError} />

            <TextField 
                id="invite-fullName"
                label="Full name"
                autoComplete="name"
                value={values.fullName}
                onChange={(v) => set("fullName", v)}
                error={errors.fullName}
            />
            <TextField 
                id="invite-jobTitle"
                label="Job title (optional)"
                value={values.jobTitle}
                onChange={(v) => set("jobTitle", v)}
                error={errors.jobTitle}
            />
            <TextField 
                id="invite-password"
                label="Password"
                type="password"
                autoComplete="new-password"
                hint="At least 8 characters. A short sentence works well."
                value={values.password}
                onChange={(v) => set("password", v)}
                error={errors.password}
            />

            <button type="submit" disabled={accept.isPending} className={primaryButtonClass}>
                {accept.isPending ? "Creating your account..." : "Join workspace"}
            </button>
            <AuthFooter text="Already have an account?" linkText="Log in" href="/login" />
        </form>
    )
}