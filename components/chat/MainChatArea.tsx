"use client";

import React from "react";
import { useChat } from "@/context/ChatProvider";
import ChatMessages from "./ChatMessages";
import ChatInput from "./ChatInput";
import { getTextFromContent } from "@/utils/messageUtils";

const MainChatArea: React.FC = () => {
  const {
    // Message State
    messages,
    streamingContent,
    thinkingContent,
    editingMessageIndex,
    editingContent,
    setEditingContent,
    startEditingMessage,
    cancelEditing,
    messagesEndRef,

    // Chat Actions
    inputMessage,
    setInputMessage,
    uploadedAttachments,
    setUploadedAttachments,
    isLoading,
    isPaymentProcessing,
    textareaHeight,
    setTextareaHeight,

    // UI State
    isSidebarCollapsed,
    isMobile,

    // Actions
    sendMessage,
    saveInlineEdit,
    retryMessage,
  } = useChat();

  return (
    <>
      <ChatMessages
        messages={messages}
        streamingContent={streamingContent}
        thinkingContent={thinkingContent}
        editingMessageIndex={editingMessageIndex}
        editingContent={editingContent}
        setEditingContent={setEditingContent}
        startEditingMessage={startEditingMessage}
        cancelEditing={cancelEditing}
        saveInlineEdit={saveInlineEdit}
        retryMessage={retryMessage}
        getTextFromContent={getTextFromContent}
        messagesEndRef={messagesEndRef}
        isMobile={isMobile}
        textareaHeight={textareaHeight}
        isLoading={isLoading}
        isPaymentProcessing={isPaymentProcessing}
      />

      <ChatInput
        inputMessage={inputMessage}
        setInputMessage={setInputMessage}
        uploadedAttachments={uploadedAttachments}
        setUploadedAttachments={setUploadedAttachments}
        sendMessage={sendMessage}
        isLoading={isLoading}
        setTextareaHeight={setTextareaHeight}
        isSidebarCollapsed={isSidebarCollapsed}
        isMobile={isMobile}
        hasMessages={messages.length > 0}
        isLoadingModels={false}
        isWalletLoading={false}
      />
    </>
  );
};

export default MainChatArea;
