export type TaskStatus = "todo" | "in_progress" | "done";

export type User = {
  id: number;
  name: string;
  username: string;
};

export type Task = {
  id: number;
  title: string;
  description: string | null;
  status: TaskStatus;
  deadline: string;
  assignee: { id: number; name: string };
  created_at: string;
  updated_at: string;
};

export type TaskInput = {
  title: string;
  description: string | null;
  status: TaskStatus;
  deadline: string;
  assignee_id: number;
};