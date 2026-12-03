// src/components/TaskCard.tsx
import {
  CalendarDays,
  Check,
  Pencil,
  Trash2,
} from "lucide-react";
import type { Task } from "@/types/task";
import { formatDate, isOverdue, isToday } from "@/lib/date";

interface Props {
  task: Task;
  onView: (task: Task) => void;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  onToggle: (id: string) => void;
}

const TaskCard = ({
  task,
  onView,
  onEdit,
  onDelete,
  onToggle,
}: Props) => {
  const overdue = isOverdue(task.dueDate);
  const today = isToday(task.dueDate);

  return (
    <article
      onClick={() => onView(task)}
      className="group cursor-pointer rounded-2xl border border-edge bg-glass p-4 backdrop-blur-xl transition hover:-translate-y-1 hover:border-violet-400/40 hover:bg-glass-strong"
    >
      <div className="flex items-start gap-3">
        <button
          onClick={(e) => {
            e.stopPropagation();
            onToggle(task.id);
          }}
          aria-label="Toggle task completion"
          className={`mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition ${
            task.completed
              ? "border-emerald-400 bg-emerald-400 text-slate-950"
              : "border-ink-muted hover:border-violet-400"
          }`}
        >
          {task.completed && <Check size={14} />}
        </button>

        <div className="min-w-0 flex-1">
          <h3
            className={`wrap-break-word font-semibold ${
              task.completed
                ? "text-ink-muted/70 line-through"
                : "text-ink"
            }`}
          >
            {task.title}
          </h3>

          <p className="mt-2 line-clamp-2 text-sm text-ink-muted">
            {task.description || "No description provided."}
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="flex items-center gap-1 text-xs text-ink-muted">
              <CalendarDays size={13} />
              {formatDate(task.dueDate)}
            </span>

            {!task.completed && overdue && (
              <span className="rounded-full bg-red-500/15 px-2 py-1 text-xs text-accent-red">
                Overdue
              </span>
            )}

            {!task.completed && today && (
              <span className="rounded-full bg-violet-500/15 px-2 py-1 text-xs text-accent-violet">
                Today
              </span>
            )}
          </div>
        </div>

        <div className="flex shrink-0 gap-1">
          <button
            aria-label="Edit task"
            onClick={(e) => {
              e.stopPropagation();
              onEdit(task);
            }}
            className="rounded-lg p-2 text-ink-muted hover:bg-glass-strong hover:text-ink"
          >
            <Pencil size={16} />
          </button>

          <button
            aria-label="Delete task"
            onClick={(e) => {
              e.stopPropagation();
              onDelete(task.id);
            }}
            className="rounded-lg p-2 text-ink-muted hover:bg-red-500/10 hover:text-accent-red"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>
    </article>
  );
}

export default TaskCard;
