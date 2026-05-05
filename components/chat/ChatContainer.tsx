"use client";

import React from "react";
import { useChat } from "@/context/ChatProvider";
import ChatHeader from "./ChatHeader";
import MainChatArea from "./MainChatArea";
import Sidebar from "./Sidebar";

interface ChatContainerProps {
  onShowQRCode: (data: {
    invoice: string;
    amount: string;
    unit: string;
  }) => void;
  isQrModalOpen: boolean;
}

const ChatContainer: React.FC<ChatContainerProps> = ({
  onShowQRCode,
  isQrModalOpen,
}) => {
  const {
    // UI State
    isSidebarOpen,
    setIsSidebarOpen,
    isSidebarCollapsed,
    setIsSidebarCollapsed,
    isMobile,
    setIsSettingsOpen,
    setInitialSettingsTab,

    // Conversation State
    conversations,
    activeConversationId,
    startNewConversation,
    loadConversation,
    deleteConversation,
  } = useChat();

  return (
    <div className="flex h-dvh w-full bg-background text-foreground overflow-hidden">
      {/* Mobile Sidebar Overlay */}
      {isMobile && isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/70 z-40 transition-opacity duration-300"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <Sidebar
        isSidebarOpen={isSidebarOpen}
        setIsSidebarOpen={setIsSidebarOpen}
        isSidebarCollapsed={isSidebarCollapsed}
        setIsSidebarCollapsed={setIsSidebarCollapsed}
        isMobile={isMobile}
        conversations={conversations}
        activeConversationId={activeConversationId}
        createNewConversation={startNewConversation}
        loadConversation={loadConversation}
        deleteConversation={deleteConversation}
        setIsSettingsOpen={setIsSettingsOpen}
        setInitialSettingsTab={setInitialSettingsTab}
      />

      {/* Main Chat Area */}
      <div
        className={`${
          !isMobile && !isSidebarCollapsed ? "ml-72" : "ml-0"
        } flex-1 flex flex-col h-full overflow-hidden relative transition-[margin] duration-300 ease-in-out`}
      >
        <ChatHeader />
        <MainChatArea />
      </div>
    </div>
  );
};

export default ChatContainer;
