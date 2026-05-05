"use client";

import React, { useEffect } from "react";
import { Menu, SquarePen } from "lucide-react";
import { useChat } from "@/context/ChatProvider";
import ModelSelector from "./ModelSelector";

const headerIconButtonClassName =
  "rounded-full p-1.5 border border-border bg-muted/50 hover:bg-muted text-foreground cursor-pointer transition-colors";

const HeaderIconButton: React.FC<{
  onClick: () => void;
  ariaLabel: string;
  className?: string;
  children: React.ReactNode;
}> = ({ onClick, ariaLabel, className = "", children }) => (
  <button
    onClick={onClick}
    className={`${headerIconButtonClassName} ${className}`.trim()}
    aria-label={ariaLabel}
  >
    {children}
  </button>
);

const ChatHeader: React.FC = () => {
  const {
    // Model State
    selectedModel,
    baseUrl,
    isModelDrawerOpen,
    setIsModelDrawerOpen,
    isWalletLoading,
    models: filteredModels,
    handleModelChange,
    configuredModels,
    toggleConfiguredModel,
    setModelProviderFor,
    fetchModels,
    isLoadingModels,

    // UI State
    isMobile,
    isSidebarCollapsed,
    setIsSidebarOpen,
    startNewConversation,

    // API State
    lowBalanceWarningForModel,
    apiKeys,

    // Settings
    setIsSettingsOpen,
    setInitialSettingsTab,
  } = useChat();

  // Auto-fetch models on mount if list is empty
  useEffect(() => {
    if (filteredModels.length === 0 && !isLoadingModels) {
      fetchModels();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      className={`fixed top-0 bg-background backdrop-blur-md z-30 transition-all duration-300 ease-in-out ${
        isMobile
          ? "left-0 right-0"
          : isSidebarCollapsed
            ? "left-0 right-0"
            : "left-72 right-0"
      }`}
    >
      <div
        className={`flex items-center justify-start h-[60px] relative ${
          isMobile ? "px-2" : "px-4"
        }`}
      >
        {/* Mobile Sidebar Button */}
        {isMobile && (
          <div className="absolute left-2 flex gap-1.5">
            <HeaderIconButton
              onClick={() => setIsSidebarOpen(true)}
              ariaLabel="Open sidebar"
            >
              <Menu className="h-4 w-4" />
            </HeaderIconButton>
            <HeaderIconButton
              onClick={() => startNewConversation()}
              ariaLabel="New chat"
            >
              <SquarePen className="h-4 w-4" />
            </HeaderIconButton>
          </div>
        )}

        {/* Desktop New Chat (only when sidebar is collapsed) */}
        {!isMobile && isSidebarCollapsed && (
          <HeaderIconButton
            onClick={() => startNewConversation()}
            className="absolute left-12"
            ariaLabel="New chat"
          >
            <SquarePen className="h-4 w-4" />
          </HeaderIconButton>
        )}

        {/* Model Selector */}
        <div
          className={`${
            isMobile
              ? "pl-20"
              : isSidebarCollapsed
                ? "pl-20"
                : ""
          }`}
        >
          <ModelSelector
            selectedModel={selectedModel}
            isModelDrawerOpen={isModelDrawerOpen}
            setIsModelDrawerOpen={setIsModelDrawerOpen}
            isAuthenticated={true}
            setIsLoginModalOpen={() => {}}
            isWalletLoading={isWalletLoading}
            filteredModels={filteredModels}
            handleModelChange={handleModelChange}
            balance={0}
            configuredModels={configuredModels}
            toggleConfiguredModel={toggleConfiguredModel}
            setModelProviderFor={setModelProviderFor}
            baseUrl={baseUrl}
            openModelsConfig={() => {
              setIsSettingsOpen(true);
              setInitialSettingsTab("models");
            }}
            lowBalanceWarningForModel={lowBalanceWarningForModel}
          />
        </div>
      </div>
    </div>
  );
};

export default ChatHeader;
