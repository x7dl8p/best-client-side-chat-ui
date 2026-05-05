"use client";

import React, { useState } from "react";
import {
  Check,
  ChevronDown,
  Key,
  Loader2,
  RefreshCw,
  Search,
  Trash2,
  Zap,
  Shield,
  Sparkles,
} from "lucide-react";
import { useModelStore, useApiKeyStore, useConversationStore } from "@/store/chatStore";
import { Model } from "@/types/chat";

const PROVIDERS = [
  { id: "openai", name: "OpenAI", icon: Zap, color: "text-emerald-500" },
  { id: "anthropic", name: "Anthropic", icon: Shield, color: "text-orange-500" },
  { id: "google", name: "Google", icon: Sparkles, color: "text-blue-500" },
];

const ModelsTab: React.FC = () => {
  const { models, selectedModel, setSelectedModel, fetchModels, isLoadingModels, activeProvider } =
    useModelStore();
  const { apiKeys, setApiKey } = useApiKeyStore();
  const { clearConversations } = useConversationStore();

  const [searchQuery, setSearchQuery] = useState("");
  const [editingProvider, setEditingProvider] = useState<string | null>(null);
  const [draftKey, setDraftKey] = useState("");
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  const filtered = models.filter(
    (m) =>
      m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.id.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleProviderEdit = (providerId: string) => {
    setEditingProvider(providerId);
    setDraftKey(apiKeys[providerId] || "");
    setFetchError(null);
  };

  const handleFetch = async (providerId: string) => {
    const key = draftKey.trim();
    if (!key) return;
    setFetchError(null);
    try {
      setApiKey(providerId, key);
      await fetchModels(key, providerId);
      setEditingProvider(null);
    } catch (err: any) {
      setFetchError(err?.message?.slice(0, 150) || "Failed to fetch models");
    }
  };

  const handleClearData = () => {
    localStorage.clear();
    window.location.reload();
  };

  return (
    <div className="space-y-6">
      {/* ── Provider & API Keys ── */}
      <div>
        <h3 className="text-sm font-semibold text-foreground mb-3">AI Provider</h3>
        <div className="space-y-2">
          {PROVIDERS.map((p) => {
            const Icon = p.icon;
            const hasKey = !!apiKeys[p.id];
            const isActive = activeProvider === p.id;
            const isEditing = editingProvider === p.id;
            return (
              <div
                key={p.id}
                className={`rounded-xl border transition-colors ${
                  isActive ? "border-primary/50 bg-primary/5" : "border-border bg-muted/20"
                }`}
              >
                <div className="flex items-center gap-3 p-3">
                  <Icon className={`h-4 w-4 shrink-0 ${p.color}`} />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium">{p.name}</div>
                    <div className="text-xs text-muted-foreground">
                      {hasKey ? (isActive ? "Active provider" : "Key saved") : "No key set"}
                    </div>
                  </div>
                  <button
                    onClick={() =>
                      isEditing ? setEditingProvider(null) : handleProviderEdit(p.id)
                    }
                    className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1 transition-colors"
                  >
                    <Key className="h-3.5 w-3.5" />
                    {hasKey ? "Edit" : "Add key"}
                  </button>
                </div>

                {isEditing && (
                  <div className="px-3 pb-3 space-y-2">
                    <div className="flex gap-2">
                      <input
                        type="password"
                        placeholder={`${p.name} API Key`}
                        value={draftKey}
                        onChange={(e) => setDraftKey(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && handleFetch(p.id)}
                        className="flex-1 bg-background border border-border rounded-lg px-3 py-2 text-sm"
                        autoFocus
                      />
                      <button
                        onClick={() => handleFetch(p.id)}
                        disabled={isLoadingModels || !draftKey.trim()}
                        className="flex items-center gap-1.5 px-3 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium disabled:opacity-50 transition-all"
                      >
                        {isLoadingModels ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <RefreshCw className="h-3.5 w-3.5" />
                        )}
                        Fetch
                      </button>
                    </div>
                    {fetchError && (
                      <p className="text-xs text-destructive">{fetchError}</p>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* ── Model Selection ── */}
      {models.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold text-foreground mb-3">
            Active Model
            <span className="ml-2 text-xs font-normal text-muted-foreground">
              ({models.length} available)
            </span>
          </h3>

          <div className="relative mb-3">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search models..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-muted/50 border border-border rounded-lg py-2 pl-9 pr-4 text-sm"
            />
          </div>

          <div className="space-y-1.5 max-h-52 overflow-y-auto pr-1">
            {filtered.map((model) => {
              const isSelected = selectedModel?.id === model.id;
              return (
                <button
                  key={model.id}
                  onClick={() => setSelectedModel(model)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm transition-colors ${
                    isSelected
                      ? "bg-primary/10 text-primary border border-primary/20"
                      : "border border-transparent hover:bg-muted/50 text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <span className="truncate text-left">{model.name}</span>
                  {isSelected && <Check className="h-3.5 w-3.5 shrink-0" />}
                </button>
              );
            })}
            {filtered.length === 0 && (
              <p className="text-center py-4 text-sm text-muted-foreground">
                No models match "{searchQuery}"
              </p>
            )}
          </div>
        </div>
      )}

      {/* ── Data Management ── */}
      <div className="border-t border-border pt-5">
        <h3 className="text-sm font-semibold text-red-500 mb-3">Data Management</h3>
        <div className="space-y-2">
          {/* Clear conversations */}
          <div className="bg-muted/30 border border-border rounded-xl p-4 flex items-center justify-between">
            <div>
              <div className="text-sm font-medium">Clear Conversations</div>
              <div className="text-xs text-muted-foreground mt-0.5">
                Delete all chat history (keeps settings)
              </div>
            </div>
            <button
              onClick={() => {
                clearConversations();
              }}
              className="p-2 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-lg transition-colors"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>

          {/* Reset all */}
          <div className="bg-red-500/5 border border-red-500/20 rounded-xl p-4 flex items-center justify-between">
            <div>
              <div className="text-sm font-medium text-foreground">Reset Everything</div>
              <div className="text-xs text-muted-foreground mt-0.5">
                Clear all data including API keys, models &amp; history
              </div>
            </div>
            {showClearConfirm ? (
              <div className="flex gap-2">
                <button
                  onClick={() => setShowClearConfirm(false)}
                  className="px-3 py-1.5 text-xs rounded-lg border border-border hover:bg-muted transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleClearData}
                  className="px-3 py-1.5 text-xs rounded-lg bg-destructive text-destructive-foreground hover:opacity-90 transition-opacity"
                >
                  Confirm
                </button>
              </div>
            ) : (
              <button
                onClick={() => setShowClearConfirm(true)}
                className="p-2 text-red-500 hover:bg-red-500/10 rounded-lg transition-colors"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ModelsTab;
