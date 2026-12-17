export type Role = "ADMIN" | "EMPLOYEE" | "PROJECT_OWNER";

export type ProjectStatus = "ACTIVE" | "ON_HOLD" | "COMPLETED" | "ARCHIVED";

export interface Tag {
    id: string;
    name: string;
    color: string | null;
}

export interface Project {
    id: string;
    name: string;
    description: string | null;
    status: ProjectStatus;
    startDate: string | null;
    endDate: string | null;
    createdAt: string;
    updatedAt: string;
    tags: Tag[];
    _count: { members: number; tasks: number };
}


export interface CreateProjectBody {
    name: string;
    description?: string;
    startDate?: string; // YYYY-MM-DD, leave out when empty
    endDate?: string;
    tagIds?: string[];
}

export interface UserSummary {
    id: string;
    fullName: string;
    email: string;
    avatarUrl: string | null;
    jobTitle?: string | null;
}

export interface ProjectMember {
    role: Role;
    joinedAt: string;
    user: UserSummary;
}

export interface AddedProjectMember {
    projectId: string;
    userId: string;
    role: Role;
    joinedAt: string;
}

export interface ProjectDetail extends Project {
    members: ProjectMember[]
}