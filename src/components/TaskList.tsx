// src/components/TaskList.tsx
import { ClipboardList } from "lucide-react";
import type { Task } from "@/types/task";
import TaskCard from "./TaskCard";

interface Props {
  tasks: Task[];
  onView: (task: Task) => void;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  onToggle: (id: string) => void;
}

const TaskList = ({
  tasks,
  onView,
  onEdit,
  onDelete,
  onToggle,
}: Props) => {
  if (tasks.length === 0) {
    return (
      <div className="flex min-h-64 flex-col items-center justify-center rounded-2xl border border-dashed border-white/15 bg-white/3 p-8 text-center">
        <ClipboardList size={42} className="text-slate-500" />

        <h3 className="mt-4 font-semibold text-white">
          No tasks found
        </h3>

        <p className="mt-2 text-sm text-slate-400">
          Create a new task to organize your day.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-3 xl:grid-cols-2">
      {tasks.map((task) => (
        <TaskCard
          key={task.id}
          task={task}
          onView={onView}
          onEdit={onEdit}
          onDelete={onDelete}
          onToggle={onToggle}
        />
      ))}
    </div>
  );
}

export default TaskList;
