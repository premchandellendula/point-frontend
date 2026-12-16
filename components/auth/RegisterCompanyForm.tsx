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

type Field = "companyName" | "fullName" | "email" | "password";
const FIELDS = ["companyName", "fullName", "email", "password"] as const;

export function RegisterCompanyForm({ onSuccess }: { onSuccess: () => void }) {
    const queryClient = useQueryClient();
    const [values, setValues] = useState<Record<Field, string>>({
        companyName: "", fullName: "", email: "", password: ""
    });
    const [clientErrors, setClientErrors] = useState<FieldErrors<Field>>({});

    const register = useMutation<unknown, ApiError, Record<Field, string>>({
        mutationFn: async (body) => {
            await request("/companies", { method: "POST", body: JSON.stringify(body) });
            return request("/users/login", {
                method: "POST",
                body: JSON.stringify({ email: body.email, password: body.password })
            })
        }
    })

    const serverErrors = useMemo(() => {
        const e = issuesToFieldErrors(register.error?.issues, FIELDS);
        if (register.error?.status === 409 && !e.email) e.email = "This email is already in use";
        return e;
    }, [register.error]);
    const errors = { ...serverErrors, ...clientErrors };
    const formError =
        register.error && Object.keys(serverErrors).length === 0 ? friendlyMessage(register.error) : "";

    const set = (field: Field, value: string) => {
        setValues((p) => ({ ...p, [field]: value }));
        if (clientErrors[field]) setClientErrors((p) => ({ ...p, [field]: undefined }));
        if (register.isError) register.reset();
    };

    const focus = (field: Field) => document.getElementById(`register-${field}`)?.focus();

    function validate(): FieldErrors<Field> {
        const e: FieldErrors<Field> = {};
        const company = values.companyName.trim();
        const name = values.fullName.trim();
        if (company.length < 2) e.companyName = "Enter your company name";
        else if (company.length > 100) e.companyName = "Use 100 characters or fewer";
        if (name.length < 3) e.fullName = "Enter your full name (at least 3 characters)";
        else if (name.length > 100) e.fullName = "Use 100 characters or fewer";
        if (!/^\S+@\S+\.\S+$/.test(values.email.trim())) e.email = "Enter a valid email address";
        if (values.password.length < 8) e.password = "Use at least 8 characters";
        else if (values.password.length > 64) e.password = "Use 64 characters or fewer";
        return e;
    }

    function handleSubmit(e: FormEvent<HTMLFormElement>){
        e.preventDefault();
        if(register.isPending) return;

        const found = validate();
        setClientErrors(found);
        const first = FIELDS.find((f) => found[f]);
        if(first) return focus(first);

        register.mutate(
            {
                companyName: values.companyName.trim(),
                fullName: values.fullName.trim(),
                email: values.email.trim().toLowerCase(),
                password: values.password
            },
            {
                onSuccess: async () => {
                    await queryClient.invalidateQueries({ queryKey: meKey });
                    toast.success("Workspace created");
                    onSuccess();
                },
                onError: (err) => {
                    const fe = issuesToFieldErrors(err.issues, FIELDS);
                    const target = FIELDS.find((f) => fe[f]);
                    if(target) focus(target);
                    else if(err.status === 409) focus("email");
                }
            }
        )
    }

    return (
        <form onSubmit={handleSubmit} noValidate className="w-full max-w-md space-y-5">
            <div>
                <h1 className="text-2xl font-semibold text-stone-900 dark:text-stone-50">Create your workspace</h1>
                <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">
                Set up your company and your admin account.
                </p>
            </div>
            <FormAlert message={formError} />

            <TextField 
                id="register-companyName"
                label="Company name"
                autoComplete="organization"
                value={values.companyName}
                onChange={(v) => set("companyName", v)}
                error={errors.companyName}
            />
            <TextField 
                id="register-fullName"
                label="Your full name"
                autoComplete="name"
                value={values.fullName}
                onChange={(v) => set("fullName", v)}
                error={errors.fullName}
            />
            <TextField 
                id="register-email"
                label="Work name"
                autoComplete="email"
                value={values.email}
                onChange={(v) => set("email", v)}
                error={errors.email}
            />
            <TextField 
                id="register-password"
                label="Password"
                type="password"
                autoComplete="new-password"
                hint="At least 8 characters. A short sentence works well."
                value={values.password}
                onChange={(v) => set("password", v)}
                error={errors.password}
            />
            <button type="submit" disabled={register.isPending} className={primaryButtonClass}>
                {register.isPending ? "Creating your workspace…" : "Create workspace"}
            </button>
            <AuthFooter text="Already have an account?" linkText="Log in" href="/login" />
        </form>
    )
}