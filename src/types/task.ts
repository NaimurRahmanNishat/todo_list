// src/types/task.ts 

export interface Task {
  id: string;
  title: string;
  description: string;
  dueDate: string;
  dueTime: string;
  completed: boolean;
  createdAt: string;
}

export type TaskInput = Pick<
  Task,
  "title" | "description" | "dueDate" | "dueTime"
>;

