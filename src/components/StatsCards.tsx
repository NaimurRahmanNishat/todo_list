// src/components/StatsCards.tsx
import { CheckCircle2, Clock3, ListTodo } from "lucide-react";
import type { Task } from "@/types/task";

interface Props {
  tasks: Task[];
}

const StatsCards = ({ tasks }: Props) => {
  const total = tasks.length;
  const completed = tasks.filter((task) => task.completed).length;
  const pending = total - completed;

  const stats = [
    {
      title: "Total Tasks",
      value: total,
      icon: ListTodo,
      color: "text-violet-300",
    },
    {
      title: "Completed",
      value: completed,
      icon: CheckCircle2,
      color: "text-emerald-300",
    },
    {
      title: "Pending",
      value: pending,
      icon: Clock3,
      color: "text-amber-300",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      {stats.map((stat) => {
        const Icon = stat.icon;

        return (
          <div
            key={stat.title}
            className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-xl"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-400">
                {stat.title}
              </p>

              <Icon className={stat.color} size={21} />
            </div>

            <p className="mt-3 text-3xl font-bold text-white">
              {stat.value}
            </p>
          </div>
        );
      })}
    </div>
  );
}

export default StatsCards;
