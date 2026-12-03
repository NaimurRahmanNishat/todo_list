// src/lib/date.ts
import type { Task } from "@/types/task";

export function getLocalDateString(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getRetentionCutoff(today = new Date()): string {
  const cutoff = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate()
  );
  cutoff.setDate(cutoff.getDate() - 7);
  return getLocalDateString(cutoff);
}

export function formatDate(dateString: string): string {
  if (!dateString) return "";
  return new Intl.DateTimeFormat("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(`${dateString}T12:00:00`));
}

export function isToday(dateString: string): boolean {
  return dateString === getLocalDateString();
}

export function isOverdue(dateString: string): boolean {
  return dateString < getLocalDateString() && dateString !== "";
}

// Check whether a task has expired
export function isTaskExpired(task: Task): boolean {
  if (task.completed) return false;
  const dueTime = task.dueTime || "23:59";
  const deadline = new Date(
    `${task.dueDate}T${dueTime}:00`
  );
  if (Number.isNaN(deadline.getTime())) {
    return false;
  }
  return Date.now() >= deadline.getTime();
}
