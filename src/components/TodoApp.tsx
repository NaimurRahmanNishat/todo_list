// src/components/TodoApp.tsx
/* eslint-disable react-hooks/set-state-in-effect */
"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Plus, Search, CalendarDays, X, AlertTriangle } from "lucide-react";
import type { Task, TaskInput } from "@/types/task";
import { getCleanTasks, saveTasks, removeExpiredTasks } from "@/lib/storage";
import { getLocalDateString, isTaskExpired } from "@/lib/date";
import Header from "./Header";
import StatsCards from "./StatsCards";
import TaskForm from "./TaskForm";
import TaskList from "./TaskList";
import TaskModal from "./TaskModal";

const TodoApp = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [ready, setReady] = useState(false);

  const [selectedDate, setSelectedDate] = useState("");
  const [search, setSearch] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [viewingTask, setViewingTask] = useState<Task | null>(null);

  // Current time for automatic expiration checking
  const [currentTime, setCurrentTime] = useState(0);

  // Load tasks from localStorage
  useEffect(() => {
    const storedTasks = getCleanTasks();

    // Support tasks created before dueTime was added
    const normalizedTasks = storedTasks.map((task) => ({
      ...task,
      dueTime: task.dueTime || "23:59",
    }));

    setTasks(normalizedTasks);
    setReady(true);
  }, []);

  // Save tasks whenever state changes
  useEffect(() => {
    if (!ready) return;

    saveTasks(tasks);
  }, [tasks, ready]);

  // Automatic cleanup and expiration checking
  useEffect(() => {
    if (!ready) return;

    const checkTasks = () => {
      // Update current time to recalculate expired tasks
      setCurrentTime(Date.now());
      // Keep existing rolling 7-day cleanup
      setTasks((previous) => removeExpiredTasks(previous));
    };

    checkTasks();

    const interval = window.setInterval(checkTasks, 10_000);

    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        checkTasks();
      }
    };

    window.addEventListener("focus", checkTasks);
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      window.clearInterval(interval);
      window.removeEventListener("focus", checkTasks);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [ready]);

  // Find expired tasks
  const expiredTasks = useMemo(() => {
    // currentTime is intentionally used to trigger recalculation
    void currentTime;

    return tasks.filter((task) => isTaskExpired(task));
  }, [tasks, currentTime]);

  // Create task
  const createTask = useCallback((data: TaskInput) => {
    const newTask: Task = {
      id: crypto.randomUUID(),
      title: data.title,
      description: data.description,
      dueDate: data.dueDate,
      dueTime: data.dueTime,
      completed: false,
      createdAt: new Date().toISOString(),
    };

    setTasks((previous) => [...previous, newTask]);
    setShowForm(false);
  }, []);

  // Update task
  const updateTask = useCallback((data: TaskInput) => {
    if (!editingTask) return;

    setTasks((previous) =>
      previous.map((task) =>
        task.id === editingTask.id
          ? { ...task, ...data }
          : task
      )
    );

    setEditingTask(null);
    setShowForm(false);
  }, [editingTask]);

  // Delete task
  const deleteTask = useCallback((id: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this task?"
    );

    if (!confirmed) return;

    setTasks((previous) =>
      previous.filter((task) => task.id !== id)
    );

    setViewingTask((previous) =>
      previous?.id === id ? null : previous
    );
  }, []);

  // Toggle completed status
  const toggleTask = useCallback((id: string) => {
    setTasks((previous) =>
      previous.map((task) =>
        task.id === id
          ? { ...task, completed: !task.completed }
          : task
      )
    );
  }, []);

  // Open edit form
  const openEdit = useCallback((task: Task) => {
    setEditingTask(task);
    setShowForm(true);
    setViewingTask(null);
  }, []);

  // Filter and sort tasks
  const filteredTasks = useMemo(() => {
    return tasks
      .filter((task) => {
        const matchesDate =
          !selectedDate || task.dueDate === selectedDate;

        const matchesSearch =
          task.title.toLowerCase().includes(search.toLowerCase()) ||
          task.description.toLowerCase().includes(search.toLowerCase());

        return matchesDate && matchesSearch;
      })
      .sort((a, b) => {
        if (a.completed !== b.completed) {
          return Number(a.completed) - Number(b.completed);
        }

        return (
          a.dueDate.localeCompare(b.dueDate) ||
          (a.dueTime || "23:59").localeCompare(b.dueTime || "23:59")
        );
      });
  }, [tasks, selectedDate, search]);

  function openCreate() {
    setEditingTask(null);
    setShowForm(true);
  }

  if (!ready) {
    return (
      <main className="flex min-h-screen items-center justify-center text-white">
        Loading your workspace...
      </main>
    );
  }

  return (
    <main className="mx-auto min-h-screen w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <Header />

      <section className="mt-8">
        <StatsCards tasks={tasks} />
      </section>

      {/* Expired task alert */}
      {expiredTasks.length > 0 && (
        <section
          role="alert"
          aria-live="polite"
          className="mt-8 rounded-2xl border border-red-500/30 bg-red-500/10 p-5"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle
              size={24}
              className="mt-0.5 shrink-0 text-red-400"
            />

            <div className="min-w-0">
              <h3 className="font-semibold text-red-300">
                Task Deadline Expired!
              </h3>

              <p className="mt-1 text-sm text-red-200/80">
                {expiredTasks.length} unfinished{" "}
                {expiredTasks.length === 1 ? "task has" : "tasks have"}{" "}
                passed their deadline.
              </p>

              <ul className="mt-3 list-inside list-disc space-y-1 text-sm text-red-200">
                {expiredTasks.slice(0, 5).map((task) => (
                  <li key={task.id}>{task.title}</li>
                ))}
              </ul>

              {expiredTasks.length > 5 && (
                <p className="mt-2 text-xs text-red-200/70">
                  And {expiredTasks.length - 5} more expired tasks.
                </p>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Main toolbar */}
      <section className="mt-10 flex flex-col gap-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-bold text-white">
              আমার কাজগুলো
            </h2>

            <p className="mt-1 text-sm text-slate-400">
              {filteredTasks.length} tasks found
            </p>
          </div>

          <button
            onClick={openCreate}
            className="flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-900/30 transition hover:bg-violet-500"
          >
            <Plus size={18} />
            Add New Task
          </button>
        </div>

        {/* Search and date filter */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="relative">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
            />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search your tasks..."
              className="w-full rounded-xl border border-white/10 bg-white/5 py-3 pl-11 pr-4 text-sm text-white outline-none placeholder:text-slate-500 focus:border-violet-400"
            />
          </div>

          <div className="relative">
            <CalendarDays
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
            />

            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-white/5 py-3 pl-11 pr-12 text-sm text-white outline-none scheme-dark focus:border-violet-400"
            />

            {selectedDate && (
              <button
                onClick={() => setSelectedDate("")}
                aria-label="Clear date filter"
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:text-white"
              >
                <X size={17} />
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setSelectedDate("")}
            className={`rounded-full px-4 py-2 text-xs font-medium transition ${
              !selectedDate
                ? "bg-violet-600 text-white"
                : "border border-white/10 bg-white/5 text-slate-400 hover:text-white"
            }`}
          >
            All Tasks
          </button>

          <button
            onClick={() => setSelectedDate(getLocalDateString())}
            className={`rounded-full px-4 py-2 text-xs font-medium transition ${
              selectedDate === getLocalDateString()
                ? "bg-violet-600 text-white"
                : "border border-white/10 bg-white/5 text-slate-400 hover:text-white"
            }`}
          >
            Today
          </button>
        </div>
      </section>

      {/* Task list */}
      <section className="mt-6">
        <TaskList
          tasks={filteredTasks}
          onView={setViewingTask}
          onEdit={openEdit}
          onDelete={deleteTask}
          onToggle={toggleTask}
        />
      </section>

      {/* Footer */}
      <footer className="mt-12 border-t border-white/10 py-6 text-center text-xs text-slate-500">
        Your tasks are stored locally on this device.
        <span className="mx-2">•</span>
        Rolling 7-day cleanup enabled.
        <span className="mx-2">•</span>
        Automatic deadline checking enabled.
      </footer>

      {/* Create / Edit modal */}
      {showForm && (
        <TaskForm
          task={editingTask}
          onSave={editingTask ? updateTask : createTask}
          onClose={() => {
            setShowForm(false);
            setEditingTask(null);
          }}
        />
      )}

      {/* Single task view */}
      {viewingTask && (
        <TaskModal
          task={viewingTask}
          onClose={() => setViewingTask(null)}
        />
      )}
    </main>
  );
};

export default TodoApp;
