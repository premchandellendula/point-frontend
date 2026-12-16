import { ApiError } from "@/lib/request";

export const errorMessage = (e: unknown) =>
    e instanceof ApiError ? e.message : "Something went wrong. Please try again.";