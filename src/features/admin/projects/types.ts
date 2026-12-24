export type ProjectStatusValue =
  | "REQUESTED"
  | "CONFIRMED"
  | "IN_PROGRESS"
  | "ON_HOLD"
  | "COMPLETED"
  | "CANCELLED";

export type ProjectFilter = ProjectStatusValue | "ALL" | "DELETED";

export type ProjectStatusCounts = Record<ProjectStatusValue, number> & {
  DELETED: number;
};

export type ProjectTaskAreaValue =
  | "DESIGN"
  | "FRONTEND"
  | "BACKEND"
  | "QA"
  | "OTHER";

export type ProjectTaskStatusValue = "TODO" | "IN_PROGRESS" | "COMPLETED";

export type ProjectTaskSummary = {
  id: string;
  title: string;
  area: ProjectTaskAreaValue;
  description: string;
  status: ProjectTaskStatusValue;
  assignedTo: string | null;
  sortOrder: number;
};

export type ProjectSummary = {
  id: string;
  title: string;
  clientName: string;
  description: string;
  status: ProjectStatusValue;
  assignedTo: string | null;
  targetDate: string | null;
  deletedAt: string | null;
  progressPercent: number;
  tasks: Pick<ProjectTaskSummary, "status">[];
};

export type ProjectProgressUpdateSummary = {
  id: string;
  percentage: number;
  note: string;
  createdAt: string;
};

export type ProjectDetails = {
  id: string;
  title: string;
  clientName: string;
  clientEmail: string | null;
  description: string;
  status: ProjectStatusValue;
  assignedTo: string | null;
  startDate: string;
  targetDate: string;
  progressPercent: number;
  createdAt: string;
  updatedAt: string;
  tasks: ProjectTaskSummary[];
  progressUpdates: ProjectProgressUpdateSummary[];
};

export const projectStatusLabels: Record<ProjectStatusValue, string> = {
  REQUESTED: "Requested",
  CONFIRMED: "Confirmed",
  IN_PROGRESS: "Building",
  ON_HOLD: "On hold",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
};

export const projectTaskAreaLabels: Record<ProjectTaskAreaValue, string> = {
  DESIGN: "Design",
  FRONTEND: "Frontend",
  BACKEND: "Backend",
  QA: "Quality assurance",
  OTHER: "Other",
};

export const projectTaskStatusLabels: Record<ProjectTaskStatusValue, string> = {
  TODO: "Not started",
  IN_PROGRESS: "In progress",
  COMPLETED: "Completed",
};
