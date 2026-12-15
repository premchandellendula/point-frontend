import { Role } from "@/lib/auth";
import { ApiError, request } from "@/lib/request";

export interface AuthUser {
    id: string;
    role: Role;
}

export interface Me {
    id: string;
    fullName: string;
    email: string;
    role: Role;
    avatarUrl: string | null;
    jobTitle: string | null;
    emailVerifiedAt: string | null;
    teamId: string | null;
    companyId: string;
}

export interface RegisterCompanyBody {
    companyName: string;
    fullName: string;
    email: string;
    password: string;
}

export interface AcceptInviteBody {
    token: string;
    fullName: string;
    password: string;
    avatarUrl?: string;
    jobTitle?: string;
}

export interface LoginBody {
    email: string;
    password: string;
}

export const authProvider = {
    registerCompany: (body: RegisterCompanyBody) => request<{ company: { id: string; name: string }; user: Me }>("/companies", {
        method: "POST",
        body: JSON.stringify(body)
    }),
    acceptInvite: (body: AcceptInviteBody) => request<Me>("/invitations/accept", { method: "POST", body: JSON.stringify(body) }),
    login: (body: LoginBody) =>
        request<{ user: AuthUser }>("/users/login", { method: "POST", body: JSON.stringify(body) }),

    logout: () => request<null>("/users/logout", { method: "POST" }),

    getIdentity: async (): Promise<Me | null> => {
        try {
            const data = await request<{ user: Me }>("/users/me");
            return data.user;
        } catch (error) {
            if(error instanceof ApiError && error.status === 401) return null;
            throw error;
        }
    }
}