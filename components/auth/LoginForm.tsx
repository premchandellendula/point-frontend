import { meKey } from "@/lib/auth";
import { FieldErrors, issuesToFieldErrors } from "@/lib/forms";
import { friendlyMessage } from "@/lib/notify";
import { ApiError, request } from "@/lib/request";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { FormEvent, useMemo, useState } from "react";
import { toast } from "sonner";
import { FormAlert } from "./FormAlert";
import { TextField } from "./TextField";
import { AuthFooter } from "./AuthFooter";
import { primaryButtonClass } from "@/lib/styles";

type Field = "email" | "password";
const FIELDS = ["email", "password"] as const;

interface Props {
    onSuccess: () => void;
}

export function LoginForm({ onSuccess }: Props) {
    const queryClient = useQueryClient();
    const [values, setValues] = useState<Record<Field, string>>({ email: "", password: "" });
    const [clientErrors, setClientErrors] = useState<FieldErrors<Field>>({})

    const login = useMutation<unknown, ApiError, Record<Field, string>>({
        mutationFn: (body) => request("/users/login", { method: "POST", body: JSON.stringify(body) }),
    });

    const serverErrors = useMemo(() => issuesToFieldErrors(login.error?.issues, FIELDS), [login.error]);
    const errors = { ...serverErrors, ...clientErrors };
    const formError = login.error && Object.keys(serverErrors).length === 0 ? friendlyMessage(login.error) : "";

    const set = (field: Field, value: string) => {
        setValues((p) => ({ ...p, [field]: value }));
        if(clientErrors[field]) setClientErrors((p) => ({ ...p, [field]: undefined }));
        if(login.isError) login.reset();
    }

    const focus = (field: Field) => document.getElementById(`login-${field}`)?.focus();

    function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (login.isPending) return;

    const found: FieldErrors<Field> = {};
    if (!/^\S+@\S+\.\S+$/.test(values.email.trim())) found.email = "Enter a valid email address";
    if (!values.password) found.password = "Enter your password";
    setClientErrors(found);
    const first = FIELDS.find((f) => found[f]);
    if (first) return focus(first);

        login.mutate(
            { email: values.email.trim(), password: values.password },
            {
                onSuccess: async () => {
                await queryClient.invalidateQueries({ queryKey: meKey });
                toast.success("Welcome back");
                onSuccess();
                },
                onError: () => focus("password"),
            },
        );
    }

    return (
        <form onSubmit={handleSubmit} noValidate className="w-full max-w-md space-y-5">
            <h1 className="text-2xl font-semibold text-stone-900 dark:text-stone-50">Access your account</h1>
            <FormAlert message={formError} />

            <TextField id="login-email" label="Email" type="email" autoComplete="email"
                value={values.email} onChange={(v) => set("email", v)} error={errors.email} />

            <div>
                <TextField id="login-password" label="Password" type="password" autoComplete="current-password"
                value={values.password} onChange={(v) => set("password", v)} error={errors.password} />
                {/* add the forgot-password link here once email is built */}
            </div>

            <button type="submit" disabled={login.isPending} className={primaryButtonClass}>
                {login.isPending ? "Logging in…" : "Log in"}
            </button>

            <AuthFooter text="New company?" linkText="Create a workspace" href="/register-company" />
        </form>
    )
}