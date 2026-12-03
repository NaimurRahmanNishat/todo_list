// src/components/TaskForm.tsx
/* eslint-disable react-hooks/set-state-in-effect */
"use client";
import { useEffect, useState } from "react";
import { X, Plus, Save } from "lucide-react";
import type { Task, TaskInput } from "@/types/task";
import { getLocalDateString } from "@/lib/date";

interface Props {
  task: Task | null;
  onSave: (data: TaskInput) => void;
  onClose: () => void;
}

const TaskForm = ({ task, onSave, onClose }: Props) => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState(getLocalDateString());
  const [dueTime, setDueTime] = useState("23:59");

  useEffect(() => {
    setTitle(task?.title ?? "");
    setDescription(task?.description ?? "");
    setDueDate(task?.dueDate ?? getLocalDateString());
    setDueTime(task?.dueTime ?? "23:59");
  }, [task]);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!title.trim() || !dueDate || !dueTime) return;

    onSave({
      title: title.trim(),
      description: description.trim(),
      dueDate,
      dueTime,
    });
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-md"
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="my-auto w-full max-w-lg rounded-3xl border border-edge bg-surface p-6 shadow-2xl sm:p-8"
      >
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-ink">
              {task ? "Edit Task" : "Create New Task"}
            </h2>

            <p className="mt-1 text-sm text-ink-muted">
              Add your task details below.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-ink-muted hover:bg-glass-strong"
          >
            <X size={20} />
          </button>
        </div>

        <div className="space-y-5">
          {/* Task Title */}
          <div>
            <label className="mb-2 block text-sm text-ink/80">
              Task Title *
            </label>

            <input
              required
              maxLength={120}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="What do you need to do?"
              className="w-full rounded-xl border border-edge bg-glass px-4 py-3 text-ink outline-none placeholder:text-ink-muted focus:border-violet-400"
            />
          </div>

          {/* Description */}
          <div>
            <label className="mb-2 block text-sm text-ink/80">
              Description
            </label>

            <textarea
              rows={4}
              maxLength={2000}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Write some details..."
              className="w-full resize-none rounded-xl border border-edge bg-glass px-4 py-3 text-ink outline-none placeholder:text-ink-muted focus:border-violet-400"
            />
          </div>

          {/* Due Date */}
          <div>
            <label className="mb-2 block text-sm text-ink/80">
              Due Date *
            </label>

            <input
              required
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full rounded-xl border border-edge bg-glass px-4 py-3 text-ink outline-none focus:border-violet-400"
            />
          </div>

          {/* Due Time */}
          <div>
            <label className="mb-2 block text-sm text-ink/80">
              Deadline Time *
            </label>

            <input
              required
              type="time"
              value={dueTime}
              onChange={(e) => setDueTime(e.target.value)}
              className="w-full rounded-xl border border-edge bg-glass px-4 py-3 text-ink outline-none focus:border-violet-400"
            />

            <p className="mt-2 text-xs text-ink-muted">
              Task will expire automatically after this time.
            </p>
          </div>
        </div>

        <div className="mt-7 flex gap-3">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-xl border border-edge px-4 py-3 text-sm text-ink/80 hover:bg-glass"
          >
            Cancel
          </button>

          <button
            type="submit"
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-violet-500"
          >
            {task ? <Save size={17} /> : <Plus size={17} />}
            {task ? "Update Task" : "Create Task"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default TaskForm;
