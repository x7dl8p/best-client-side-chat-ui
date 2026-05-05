"use client";

import React, { useState } from "react";
import { useChat } from "@/context/ChatProvider";
import { Eye, EyeOff, Trash2, Key, Save } from "lucide-react";

interface ApiKeysTabProps {
  setActiveTab: (tab: string) => void;
  isMobile?: boolean;
}

const ApiKeysTab: React.FC<ApiKeysTabProps> = () => {
  const { apiKeys, setApiKey } = useChat();
  const [showKeys, setShowKeys] = useState<Record<string, boolean>>({});

  const toggleShowKey = (provider: string) => {
    setShowKeys(prev => ({ ...prev, [provider]: !prev[provider] }));
  };

  const providers = [
    { id: "openai", name: "OpenAI", placeholder: "sk-..." },
    { id: "google", name: "Google (Gemini)", placeholder: "AIza..." },
    { id: "anthropic", name: "Anthropic (Claude)", placeholder: "sk-ant-..." },
  ];

  return (
    <div className="space-y-6">
      <div className="bg-muted/30 p-4 rounded-xl border border-border">
        <p className="text-sm text-muted-foreground">
          Enter your API keys below. They are stored locally in your browser and never sent to our servers.
        </p>
      </div>

      <div className="space-y-4">
        {providers.map((provider) => (
          <div key={provider.id} className="space-y-2">
            <label className="text-sm font-medium flex items-center gap-2">
              <Key className="h-4 w-4" />
              {provider.name}
            </label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <input
                  type={showKeys[provider.id] ? "text" : "password"}
                  value={apiKeys[provider.id] || ""}
                  onChange={(e) => setApiKey(provider.id, e.target.value)}
                  placeholder={provider.placeholder}
                  className="w-full bg-muted/50 border border-border rounded-lg py-2 px-3 pr-10 text-sm focus:outline-none focus:ring-1 focus:ring-primary"
                />
                <button
                  onClick={() => toggleShowKey(provider.id)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showKeys[provider.id] ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {apiKeys[provider.id] && (
                <button
                  onClick={() => setApiKey(provider.id, "")}
                  className="p-2 text-muted-foreground hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-colors"
                  title="Clear Key"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ApiKeysTab;
