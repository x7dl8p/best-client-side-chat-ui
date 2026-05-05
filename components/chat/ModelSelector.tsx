"use client";

import { useRef, useEffect, useState } from "react";
import {
  ChevronDown,
  Loader2,
  Search,
  Settings,
  Star,
} from "lucide-react";
import { Model } from "@/types/chat";
import { useMediaQuery } from "@/hooks/useMediaQuery";

interface ModelSelectorProps {
  selectedModel: Model | null;
  isModelDrawerOpen: boolean;
  setIsModelDrawerOpen: (isOpen: boolean) => void;
  isAuthenticated: boolean;
  setIsLoginModalOpen: (isOpen: boolean) => void;
  isWalletLoading: boolean;
  filteredModels: Model[];
  handleModelChange: (model: Model) => void;
  balance: number;
  configuredModels: string[];
  openModelsConfig?: () => void;
  toggleConfiguredModel: (modelId: string) => void;
  setModelProviderFor?: (modelId: string, baseUrl: string) => void;
  baseUrl?: string;
  lowBalanceWarningForModel: boolean;
}

export default function ModelSelector({
  selectedModel,
  isModelDrawerOpen,
  setIsModelDrawerOpen,
  filteredModels,
  handleModelChange,
  openModelsConfig,
}: ModelSelectorProps) {
  const modelDrawerRef = useRef<HTMLDivElement>(null);
  const toggleButtonRef = useRef<HTMLButtonElement>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const searchInputRef = useRef<HTMLInputElement>(null);
  const isMobile = useMediaQuery("(max-width: 768px)");

  // Focus search input when drawer opens
  useEffect(() => {
    if (isModelDrawerOpen && searchInputRef.current) {
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 100);
    } else {
      setSearchQuery("");
    }
  }, [isModelDrawerOpen]);

  // Close model drawer when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent | TouchEvent) => {
      if (!isModelDrawerOpen) return;
      const target = event.target as Node;
      if (!modelDrawerRef.current?.contains(target) && !toggleButtonRef.current?.contains(target)) {
        setIsModelDrawerOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isModelDrawerOpen, setIsModelDrawerOpen]);

  const filtered = filteredModels.filter((m) =>
    m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    m.id.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="relative">
      <button
        ref={toggleButtonRef}
        onClick={() => setIsModelDrawerOpen(!isModelDrawerOpen)}
        className="flex items-center gap-2 px-3 py-1.5 rounded-lg hover:bg-muted/50 transition-colors"
      >
        <span className="font-medium">{selectedModel?.name || "Select Model"}</span>
        <ChevronDown className={`h-4 w-4 transition-transform ${isModelDrawerOpen ? "rotate-180" : ""}`} />
      </button>

      {isModelDrawerOpen && (
        <div
          ref={modelDrawerRef}
          className={`absolute top-full left-0 mt-2 w-72 bg-card border border-border rounded-xl shadow-lg z-50 overflow-hidden flex flex-col ${
            isMobile ? "fixed inset-x-4 top-20 w-auto" : ""
          }`}
        >
          <div className="p-2 border-b border-border">
            <div className="relative">
              <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              <input
                ref={searchInputRef}
                type="text"
                placeholder="Search models..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-muted/50 border border-border rounded-md py-1 pl-8 pr-8 text-sm focus:outline-none focus:ring-1 focus:ring-primary"
              />
              <button
                onClick={openModelsConfig}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <Settings className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="max-h-80 overflow-y-auto p-1">
            {filtered.length > 0 ? (
              filtered.map((model) => (
                <button
                  key={model.id}
                  onClick={() => {
                    handleModelChange(model);
                    setIsModelDrawerOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors ${
                    selectedModel?.id === model.id
                      ? "bg-primary/10 text-primary"
                      : "hover:bg-muted/50"
                  }`}
                >
                  <span>{model.name}</span>
                  {selectedModel?.id === model.id && <Star className="h-3.5 w-3.5 fill-current" />}
                </button>
              ))
            ) : (
              <div className="p-4 text-center text-sm text-muted-foreground">
                No models found
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
