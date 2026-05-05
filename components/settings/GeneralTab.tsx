"use client";

import React from "react";
import ThemeSettings from "./ThemeSettings";
import { Trash2 } from "lucide-react";

interface GeneralTabProps {
  onClose: () => void;
}

const GeneralTab: React.FC<GeneralTabProps> = ({ onClose }) => {
  const handleResetApp = () => {
    if (
      window.confirm(
        "Are you sure you want to reset the app? This will clear all your messages, API keys, and settings from this browser."
      )
    ) {
      localStorage.clear();
      window.location.reload();
    }
  };

  return (
    <div className="space-y-6">
      {/* Theme Settings */}
      <ThemeSettings />

      <div className="pt-6 border-t border-border">
        <h3 className="text-sm font-medium text-red-600 dark:text-red-400 mb-3">
          App Management
        </h3>
        <div className="bg-red-500/5 border border-red-500/20 rounded-xl p-4 flex items-center justify-between">
          <div>
            <div className="text-sm font-medium text-foreground">Reset Application</div>
            <div className="text-xs text-muted-foreground mt-1">
              Clear all local data and start fresh
            </div>
          </div>
          <button
            onClick={handleResetApp}
            className="p-2 text-red-600 dark:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
            title="Reset App"
          >
            <Trash2 className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Version Information */}
      <div className="pt-8 text-center">
        <div className="text-xs text-muted-foreground opacity-50">
          Pure Client Chat v1.0.0
        </div>
      </div>
    </div>
  );
};

export default GeneralTab;
