// src/components/ThemeSettings.tsx
"use client";

import { useEffect, useLayoutEffect, useState } from "react";
import { Palette, RotateCcw, X } from "lucide-react";
import { applyTheme, BackgroundMode, clearTheme, DEFAULT_THEME, loadTheme, saveTheme, Theme } from "@/lib/theme";

const BACKGROUND_OPTIONS: { value: BackgroundMode; label: string }[] = [
  { value: "dark", label: "ডার্ক" },
  { value: "custom", label: "কাস্টম" },
  { value: "transparent", label: "ট্রান্সপারেন্ট" },
];

interface ColorRowProps {
  label: string;
  hint: string;
  value: string;
  onChange: (value: string) => void;
}

function ColorRow({ label, hint, value, onChange }: ColorRowProps) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-3">
      <span className="min-w-0">
        <span className="block text-sm text-slate-100">{label}</span>
        <span className="block text-xs text-slate-400">{hint}</span>
      </span>

      <span className="flex shrink-0 items-center gap-2">
        <span className="font-mono text-xs uppercase text-slate-400">
          {value}
        </span>

        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-8 w-10 cursor-pointer rounded-md border border-white/20 bg-transparent p-0.5 focus-visible:ring-2 focus-visible:ring-violet-400"
        />
      </span>
    </label>
  );
}

// NOTE: This panel intentionally uses fixed colours instead of the theme
// variables. That way it always stays readable and the Reset button always
// reachable, even if the user picks an unreadable colour combination.
const ThemeSettings = () => {
  // Rendered only after TodoApp has mounted on the client, so reading
  // localStorage in the initializer cannot cause a hydration mismatch.
  const [theme, setTheme] = useState<Theme>(() => loadTheme());
  const [open, setOpen] = useState(false);

  // Apply on mount and on every change. Also re-applies the saved theme
  // after React Strict Mode's dev remount clears attributes on <html>.
  useLayoutEffect(() => {
    applyTheme(theme);
  }, [theme]);

  // Close with Escape
  useEffect(() => {
    if (!open) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  function update(patch: Partial<Theme>) {
    const next = { ...theme, ...patch };
    setTheme(next);
    saveTheme(next);
  }

  function reset() {
    clearTheme();
    setTheme(DEFAULT_THEME);
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label="থিম সেটিংস"
        aria-expanded={open}
        title="থিম সেটিংস"
        className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/15 bg-slate-900 text-slate-100 shadow-lg hover:bg-slate-800"
      >
        <Palette size={19} />
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="থিম সেটিংস"
          className="absolute left-0 top-full z-30 mt-3 w-72 max-w-[calc(100vw-2rem)] rounded-2xl border border-white/15 bg-slate-900 p-4 text-slate-100 shadow-2xl sm:left-auto sm:right-0"
        >
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-sm font-semibold">থিম সেটিংস</h3>

            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="বন্ধ করুন"
              className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
            >
              <X size={16} />
            </button>
          </div>

          {/* Background */}
          <section>
            <p className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-400">
              ব্যাকগ্রাউন্ড
            </p>

            <div className="grid grid-cols-3 gap-1 rounded-xl bg-white/5 p-1">
              {BACKGROUND_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={theme.bg === option.value}
                  onClick={() => update({ bg: option.value })}
                  className={`rounded-lg px-1 py-2 text-xs font-medium ${
                    theme.bg === option.value
                      ? "bg-violet-600 text-white"
                      : "text-slate-300 hover:bg-white/10"
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>

            {theme.bg === "custom" && (
              <div className="mt-3">
                <ColorRow
                  label="ব্যাকগ্রাউন্ডের রঙ"
                  hint="পুরো পেজের রঙ"
                  value={theme.bgColor}
                  onChange={(value) => update({ bgColor: value })}
                />
              </div>
            )}

            {theme.bg === "transparent" && (
              <p className="mt-3 text-xs leading-5 text-slate-400">
                ব্যাকগ্রাউন্ড একদম স্বচ্ছ হবে। সাধারণ ব্রাউজার ট্যাবে এটি
                ব্রাউজারের ডিফল্ট রঙ (সাদা) দেখাতে পারে। তখন নিচে লেখার রঙ
                গাঢ় করে নিন।
              </p>
            )}
          </section>

          {/* Text colours */}
          <section className="mt-5">
            <p className="mb-3 text-xs font-medium uppercase tracking-wide text-slate-400">
              লেখার রঙ
            </p>

            <div className="space-y-3">
              <ColorRow
                label="মূল লেখা"
                hint="শিরোনাম, সংখ্যা, টাস্কের নাম"
                value={theme.textMain}
                onChange={(value) => update({ textMain: value })}
              />

              <ColorRow
                label="হালকা লেখা"
                hint="বিবরণ, লেবেল, তারিখ"
                value={theme.textMuted}
                onChange={(value) => update({ textMuted: value })}
              />
            </div>
          </section>

          <button
            type="button"
            onClick={reset}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 px-3 py-2.5 text-xs font-medium text-slate-300 hover:bg-white/10 hover:text-white"
          >
            <RotateCcw size={14} />
            ডিফল্টে ফিরে যান
          </button>
        </div>
      )}
    </div>
  );
};

export default ThemeSettings;
