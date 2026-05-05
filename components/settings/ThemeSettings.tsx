"use client";

import { useTheme } from "next-themes";
import { Sun, Moon, Monitor } from "lucide-react";
import { useEffect, useState } from "react";

export default function ThemeSettings() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="mb-6">
        <h3 className="text-sm font-medium text-foreground/80 mb-2">Theme</h3>
        <div className="bg-muted/50 border border-border rounded-xl p-1 flex gap-1 h-10 animate-pulse" />
      </div>
    );
  }

  const themes = [
    { id: "light", label: "Light", icon: Sun },
    { id: "dark", label: "Dark", icon: Moon },
    { id: "system", label: "System", icon: Monitor },
  ];

  return (
    <div className="mb-6">
      <h3 className="text-sm font-medium text-foreground/80 mb-2">Appearance</h3>
      <div className="bg-muted/30 border border-border rounded-xl p-1 grid grid-cols-3 gap-1">
        {themes.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setTheme(id)}
            className={`flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
              theme === id
                ? "bg-background text-foreground shadow-sm border border-border/50"
                : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
            }`}
          >
            <Icon className="h-4 w-4" />
            <span className="hidden sm:inline">{label}</span>
          </button>
        ))}
      </div>
      <p className="text-[10px] text-muted-foreground mt-2 px-1">
        Choose your preferred theme for the interface.
      </p>
    </div>
  );
}
