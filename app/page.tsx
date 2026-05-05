"use client";

import { Suspense, useState } from "react";
import { Loader2 } from "lucide-react";
import { ChatProvider } from "@/context/ChatProvider";
import ChatContainer from "@/components/chat/ChatContainer";
import SettingsModal from "@/components/SettingsModal";
import { useChat } from "@/context/ChatProvider";

const FullPageLoader = () => (
  <div className="flex items-center justify-center h-dvh w-full bg-background">
    <Loader2 className="h-8 w-8 text-white/50 animate-spin" />
  </div>
);

import OnboardingModal from "@/components/OnboardingModal";

function ChatPageContent() {
  const {
    // UI State
    isSettingsOpen,
    setIsSettingsOpen,
    initialSettingsTab,
    isOnboardingVisible,

    // API State
    baseUrl,
    models,
    fetchModels,

    // Model State
    configuredModels,
    toggleConfiguredModel,
    setConfiguredModels,
    modelProviderMap,
    setModelProviderFor,

    // Chat State
    clearConversations,
  } = useChat();

  return (
    <div className="flex h-dvh w-full bg-background text-foreground overflow-hidden">
      <ChatContainer
        onShowQRCode={() => {}}
        isQrModalOpen={false}
      />

      {/* Modals */}
      {isSettingsOpen && (
        <SettingsModal
          isOpen={isSettingsOpen}
          onClose={() => setIsSettingsOpen(false)}
          initialActiveTab={initialSettingsTab as any}
          models={models}
          clearConversations={clearConversations}
          configuredModels={configuredModels}
          toggleConfiguredModel={toggleConfiguredModel}
        />
      )}

      {isOnboardingVisible && <OnboardingModal />}
    </div>
  );
}

export default function ChatPage() {
  return (
    <Suspense fallback={<FullPageLoader />}>
      <ChatProvider>
        <ChatPageContent />
      </ChatProvider>
    </Suspense>
  );
}
