// src/components/TaskModal.tsx
"use client";
import { CalendarDays, Clock, X } from "lucide-react";
import type { Task } from "@/types/task";
import { formatDate } from "@/lib/date";

interface Props {
  task: Task | null;
  onClose: () => void;
}

const TaskModal = ({ task, onClose }: Props) => {
  if (!task) return null;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/70 p-4 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-3xl border border-white/10 bg-slate-900 p-6 shadow-2xl sm:p-8"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="rounded-full bg-violet-500/15 px-3 py-1 text-xs text-violet-300">
              Task Details
            </span>

            <h2 className="mt-4 wrap-break-word text-2xl font-bold text-white">
              {task.title}
            </h2>
          </div>

          <button
            onClick={onClose}
            className="rounded-xl p-2 text-slate-400 hover:bg-white/10"
          >
            <X size={20} />
          </button>
        </div>

        <div className="mt-6 rounded-2xl bg-white/5 p-4">
          <p className="whitespace-pre-wrap wrap-break-word text-sm leading-7 text-slate-300">
            {task.description || "No description provided."}
          </p>
        </div>

        <div className="mt-6 space-y-4">
          <div className="flex items-center gap-3 text-sm text-slate-300">
            <CalendarDays className="text-violet-300" size={18} />
            Due Date: {formatDate(task.dueDate)}
          </div>

          <div className="flex items-center gap-3 text-sm text-slate-300">
            <Clock className="text-violet-300" size={18} />
            Created: {formatDate(task.createdAt.slice(0, 10))}
          </div>

          <div className="flex items-center gap-3 text-sm">
            <span
              className={`h-2.5 w-2.5 rounded-full ${
                task.completed ? "bg-emerald-400" : "bg-amber-400"
              }`}
            />

            <span className="text-slate-300">
              Status: {task.completed ? "Completed" : "Pending"}
            </span>
          </div>
        </div>

        <button
          onClick={onClose}
          className="mt-8 w-full rounded-xl bg-violet-600 py-3 text-sm font-semibold text-white hover:bg-violet-500"
        >
          Close Details
        </button>
      </div>
    </div>
  );
}

export default TaskModal;
