"use client";

import { inputClass, labelClass } from "@/lib/styles";
import { useState } from "react";

interface Props {
    id: string;
    label: string;
    value: string;
    onChange: (value: string) => void;
    type?: "text" | "email" | "password";
    autoComplete?: string;
    placeholder?: string;
    hint?: string;
    error?: string;
}

export function TextField({ id, label, value, onChange, type = "text", autoComplete, placeholder, hint, error }: Props) {
    const [show, setShow] = useState(false);
    const isPassword = type === "password";
    const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;

    const input = (
        <input
            id={id}
            type={isPassword && show ? "text" : type}
            className={isPassword ? `${inputClass} pr-16` : inputClass}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            autoComplete={autoComplete}
            placeholder={placeholder}
            aria-invalid={Boolean(error)}
            aria-describedby={describedBy}
        />
    )

    return (
        <div>
            <label htmlFor={id} className={labelClass}>{label}</label>
            {isPassword ? (
                <div className="relative">
                    {input}
                    <button
                        type="button"
                        onClick={() => setShow((s) => !s)} 
                        aria-pressed={show}
                        className="absolute inset-y-0 right-2 my-1 rounded px-2 text-xs font-medium text-stone-600 hover:text-stone-900 focus-visible:outline-2 focus-visible:outline-purple-600 dark:text-stone-400 dark:hover:text-stone-50"
                    >
                        {show ? "Hide" : "Show"}
                    </button>
                </div>
            ) : (
                input
            )}
            {error ? (
                <p id={`${id}-error`} className="mt-1 text-sm text-red-700 dark:text-red-400">{error}</p>
            ) : hint ? (
                <p id={`${id}-hint`} className="mt-1 text-xs text-stone-500 dark:text-stone-400">{hint}</p>
            ) : null}
        </div>
    )
}