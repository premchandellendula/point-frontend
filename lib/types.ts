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

export type TaskType = "TASK" | "FEATURE" | "ISSUE";
export type Priority = "LOW" | "MEDIUM" | "HIGH" | "URGENT";
export type BillingType = "BILLABLE" | "NON_BILLABLE";
export type StatusCategory = "OPEN" | "IN_PROGRESS" | "DONE" | "CLOSED";

export interface WorkflowStatus {
    id: string;
    name: string;
    category: StatusCategory;
    color: string | null;
    position: number;
    isDefault: boolean;
}

export interface Task {
    id: string;
    title: string;
    description: string | null;
    type: TaskType;
    priority: Priority;
    billingType: BillingType;
    requestDate: string | null;
    startDate: string | null;
    dueDate: string | null;
    projectId: string;
    parentId: string | null;
    createdById: string;
    createdAt: string;
    updatedAt: string;
    status: Pick<WorkflowStatus, "id" | "name" | "category" | "color">;
    assignee: { id: string; fullName: string; avatarUrl: string | null } | null;
    tags: Tag[];
}

export interface TimeLog {
    id: string;
    taskId: string;
    userId: string;
    startedAt: string;
    endedAt: string | null;  // null = timer running
    seconds: number | null;
    note: string | null;
    createdAt: string;
    user: { id: string; fullName: string; avatarUrl: string | null };
}