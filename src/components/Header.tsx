// src/components/Header.tsx
import { CheckCircle2, CalendarDays } from "lucide-react";

const Header = () => {
  return (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <div className="mb-2 flex items-center gap-2 text-sm text-violet-300">
          <CalendarDays size={17} />
          PERSONAL WORKSPACE
        </div>

        <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
          My Daily Tasks
        </h1>

        <p className="mt-2 text-sm text-slate-400">
          Organize your day. Focus on what matters.
        </p>
      </div>

      <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-emerald-300 backdrop-blur-xl">
        <CheckCircle2 size={17} />
        <span>Personal Workspace</span>
      </div>
    </header>
  );
}

export default Header;
