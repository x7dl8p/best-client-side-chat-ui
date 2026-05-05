"use client";

import React from "react";

interface HistoryTabProps {
  clearConversations: () => void;
  onClose: () => void;
}

const HistoryTab: React.FC<HistoryTabProps> = ({
  clearConversations,
  onClose,
}) => {
  const handleClearConversations = () => {
    if (
      window.confirm(
        "Are you sure you want to clear all conversations? This cannot be undone."
      )
    ) {
      clearConversations();
      onClose();
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-sm font-medium text-red-600 dark:text-red-400 mb-3">
          Danger Zone
        </h3>
        <div className="space-y-3">
          <div className="flex items-center justify-between p-3 bg-red-500/5 border border-red-500/20 rounded-md">
            <div>
              <div className="text-sm text-foreground">Clear Conversations</div>
              <div className="text-xs text-muted-foreground">
                Remove all chat history from local storage
              </div>
            </div>
            <button
              onClick={handleClearConversations}
              className="px-3 py-1.5 text-sm text-red-600 dark:text-red-400 bg-red-500/10 border border-red-500/30 rounded-md hover:bg-red-500/20 transition-colors"
              type="button"
            >
              Clear
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HistoryTab;
