// src/lib/storage.ts
import type { Task } from "@/types/task";
import { getRetentionCutoff } from "./date";

const STORAGE_KEY = "personal-todo-tasks";

export function getTasks(): Task[] {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return [];
    const parsed: unknown = JSON.parse(stored);
    if (!Array.isArray(parsed)) return [];
    return parsed as Task[];
  } catch (error) {
    console.error("Failed to read tasks:", error);
    return [];
  }
}

export function saveTasks(tasks: Task[]): void {
  if (typeof window === "undefined") return;

  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(tasks)
    );
  } catch (error) {
    console.error("Failed to save tasks:", error);
  }
}

export function removeExpiredTasks(tasks: Task[]): Task[] {
  const cutoff = getRetentionCutoff();
  return tasks.filter(
    (task) => task.dueDate >= cutoff
  );
}

export function getCleanTasks(): Task[] {
  const tasks = getTasks();
  const cleanTasks = removeExpiredTasks(tasks);
  if (cleanTasks.length !== tasks.length) {
    saveTasks(cleanTasks);
  }
  return cleanTasks;
}
