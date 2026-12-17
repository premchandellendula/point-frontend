"use client";

import { FormEvent, useMemo, useState } from "react";
import { toast } from "sonner";
import { useCreateProject, useTags } from "@/hooks/useProjects";
import { friendlyMessage } from "@/lib/notify";
import { issuesToFieldErrors, type FieldErrors } from "@/lib/forms";
import { inputClass, labelClass, primaryButtonClass, secondaryButtonClass } from "@/lib/styles";
import { CreateProjectBody } from "@/lib/types";
import { Modal } from "../common/Modal";
import { FormAlert } from "../auth/FormAlert";
import { TextField } from "../auth/TextField";


type Field = "name" | "description" | "startDate" | "endDate";
const FIELDS = ["name", "description", "startDate", "endDate"] as const;
const empty = { name: "", description: "", startDate: "", endDate: "" };

export function CreateProjectDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
    const [values, setValues] = useState<Record<Field, string>>(empty);
    const [tagIds, setTagIds] = useState<string[]>([]);
    const [clientErrors, setClientErrors] = useState<FieldErrors<Field>>({});
    const create = useCreateProject();
    const { data: tagData } = useTags();
    const tags = tagData?.data ?? [];

    const serverErrors = useMemo(
        () => issuesToFieldErrors(create.error && "issues" in create.error ? (create.error as { issues: never[] }).issues : [], FIELDS),
        [create.error],
    );
    const errors = { ...serverErrors, ...clientErrors };
    const formError = create.error && Object.keys(serverErrors).length === 0 ? friendlyMessage(create.error) : "";

    const set = (field: Field, value: string) => {
        setValues((p) => ({ ...p, [field]: value }));
        if (clientErrors[field]) setClientErrors((p) => ({ ...p, [field]: undefined }));
        if (create.isError) create.reset();
    };

    const close = () => {
        setValues(empty);
        setTagIds([]);
        setClientErrors({});
        create.reset();
        onClose();
    };

    function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        if (create.isPending) return;

        const found: FieldErrors<Field> = {};
        const name = values.name.trim();
        if (name.length < 2) found.name = "Enter a project name (at least 2 characters)";
        else if (name.length > 100) found.name = "Use 100 characters or fewer";
        if (values.description.length > 2000) found.description = "Use 2000 characters or fewer";
        if (values.startDate && values.endDate && values.endDate < values.startDate) {
            found.endDate = "End date can't be before the start date";
        }
        setClientErrors(found);
        const first = FIELDS.find((f) => found[f]);
        if (first) return void document.getElementById(`project-${first}`)?.focus();

        const body: CreateProjectBody = {
            name,
            ...(values.description.trim() && { description: values.description.trim() }),
            ...(values.startDate && { startDate: values.startDate }),
            ...(values.endDate && { endDate: values.endDate }),
            ...(tagIds.length && { tagIds }),
        };

        create.mutate(body, {
            onSuccess: () => {
                toast.success("Project created");
                close();
            },
        });
    }

    return (
        <Modal open={open} onClose={close} title="New project">
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <FormAlert message={formError} />

            <TextField id="project-name" label="Name" value={values.name} onChange={(v) => set("name", v)} error={errors.name} />

            <div>
                <label htmlFor="project-description" className={labelClass}>Description (optional)</label>
                <textarea
                    id="project-description"
                    rows={3}
                    className={inputClass}
                    value={values.description}
                    onChange={(e) => set("description", e.target.value)}
                    aria-invalid={Boolean(errors.description)}
                />
                {errors.description && <p className="mt-1 text-sm text-red-700 dark:text-red-400">{errors.description}</p>}
            </div>

            <div className="grid grid-cols-2 gap-3">
                {(["startDate", "endDate"] as const).map((f) => (
                    <div key={f}>
                        <label htmlFor={`project-${f}`} className={labelClass}>{f === "startDate" ? "Start date" : "End date"}</label>
                        <input
                            id={`project-${f}`}
                            type="date"
                            className={inputClass}
                            value={values[f]}
                            onChange={(e) => set(f, e.target.value)}
                            aria-invalid={Boolean(errors[f])}
                        />
                        {errors[f] && <p className="mt-1 text-sm text-red-700 dark:text-red-400">{errors[f]}</p>}
                    </div>
                ))}
            </div>

            {tags.length > 0 && (
                <fieldset>
                    <legend className={labelClass}>Tags (optional)</legend>
                    <div className="mt-2 flex flex-wrap gap-2">
                        {tags.map((t) => {
                            const on = tagIds.includes(t.id);
                            return (
                                <button
                                    key={t.id}
                                    type="button"
                                    aria-pressed={on}
                                    onClick={() => setTagIds((p) => (on ? p.filter((x) => x !== t.id) : [...p, t.id]))}
                                    className={`rounded-full border px-3 py-1 text-xs font-medium ${
                                    on
                                        ? "border-purple-600 bg-purple-50 text-purple-800 dark:border-purple-500 dark:bg-purple-950 dark:text-purple-200"
                                        : "border-stone-300 text-stone-700 hover:border-stone-400 dark:border-stone-700 dark:text-stone-300"
                                    }`}
                                >
                                    {t.name}
                                </button>
                            );
                        })}
                    </div>
                </fieldset>
            )}

            <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={close} className={secondaryButtonClass}>Cancel</button>
                <button type="submit" disabled={create.isPending} className={`${primaryButtonClass} w-auto!`}>
                    {create.isPending ? "Creating…" : "Create project"}
                </button>
            </div>
        </form>
        </Modal>
    );
}