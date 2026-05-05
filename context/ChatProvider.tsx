"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
  useRef,
} from "react";
import { v4 as uuidv4 } from "uuid";
import { Message, Conversation, Model, MessageAttachment } from "@/types/chat";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import {
  useModelStore,
  useConversationStore,
  useApiKeyStore,
} from "@/store/chatStore";

interface ChatContextType {
  // UI State
  isSettingsOpen: boolean;
  setIsSettingsOpen: (open: boolean) => void;
  isSidebarOpen: boolean;
  setIsSidebarOpen: (open: boolean) => void;
  isSidebarCollapsed: boolean;
  setIsSidebarCollapsed: (collapsed: boolean) => void;
  isModelDrawerOpen: boolean;
  setIsModelDrawerOpen: (open: boolean) => void;
  isMobile: boolean;
  initialSettingsTab: string;
  setInitialSettingsTab: (tab: string) => void;
  textareaHeight: number;
  setTextareaHeight: (height: number) => void;
  isOnboardingVisible: boolean;
  setIsOnboardingVisible: (visible: boolean) => void;

  // API State
  baseUrl: string;
  setBaseUrl: (url: string) => void;
  apiKeys: Record<string, string>;
  setApiKey: (provider: string, key: string) => void;
  models: Model[];
  selectedModel: Model | null;
  setSelectedModel: (model: Model) => void;
  isLoadingModels: boolean;
  fetchModels: (apiKey?: string, providerId?: string) => Promise<void>;
  handleModelChange: (model: Model) => void;
  lowBalanceWarningForModel: boolean;

  // Chat State
  conversations: Conversation[];
  activeConversationId: string | null;
  messages: Message[];
  setMessages: (messages: Message[]) => void;
  inputMessage: string;
  setInputMessage: (message: string) => void;
  isLoading: boolean;
  streamingContent: string;
  thinkingContent: string;
  getStreamingContentFor: (id: string | null) => string;
  getThinkingContentFor: (id: string | null) => string;

  // Actions
  startNewConversation: () => void;
  loadConversation: (id: string) => void;
  deleteConversation: (id: string) => void;
  sendMessage: () => Promise<void>;
  clearConversations: () => void;

  // Editing state
  editingMessageIndex: number | null;
  editingContent: string;
  setEditingContent: (content: string) => void;
  startEditingMessage: (index: number) => void;
  cancelEditing: () => void;

  // Placeholders for compatibility
  isAuthenticated: boolean;
  isSyncing: boolean;
  isWalletLoading: boolean;
  isPaymentProcessing: boolean;
  balance: number;
  conversationsLoaded: boolean;
  getActiveConversationId: () => string | null;
  uploadedAttachments: MessageAttachment[];
  setUploadedAttachments: React.Dispatch<React.SetStateAction<MessageAttachment[]>>;
  configuredModels: string[];
  toggleConfiguredModel: (id: string) => void;
  setConfiguredModels: (models: string[]) => void;
  modelProviderMap: Record<string, string>;
  setModelProviderFor: (id: string, provider: string) => void;
  saveInlineEdit: () => void;
  retryMessage: (index: number) => void;
  messagesEndRef: React.RefObject<HTMLDivElement | null>;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

export const useChat = () => {
  const context = useContext(ChatContext);
  if (!context) throw new Error("useChat must be used within a ChatProvider");
  return context;
};

export const ChatProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const isMobile = useMediaQuery("(max-width: 768px)");
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [initialSettingsTab, setInitialSettingsTab] = useState("general");
  const [textareaHeight, setTextareaHeight] = useState(60);
  const [isModelDrawerOpen, setIsModelDrawerOpen] = useState(false);
  const [isOnboardingVisible, setIsOnboardingVisible] = useState(false);

  // Editing state
  const [editingMessageIndex, setEditingMessageIndex] = useState<number | null>(null);
  const [editingContent, setEditingContent] = useState("");

  // Attachments state
  const [uploadedAttachments, setUploadedAttachments] = useState<MessageAttachment[]>([]);

  const [inputMessage, setInputMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [streamingContent, setStreamingContent] = useState("");
  const [thinkingContent, setThinkingContent] = useState("");

  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // ── Zustand stores ────────────────────────────────────────────────────────
  const { apiKeys, setApiKey } = useApiKeyStore();
  const {
    models,
    selectedModel,
    isLoadingModels,
    setSelectedModel,
    fetchModels: storeFetchModels,
  } = useModelStore();
  const {
    conversations,
    activeConversationId,
    getActiveMessages,
    startNewConversation: storeStartNew,
    loadConversation: storeLoad,
    deleteConversation: storeDelete,
    clearConversations: storeClear,
    setMessages: storeSetMessages,
    updateConversationTitle,
  } = useConversationStore();

  // ── Derived ───────────────────────────────────────────────────────────────
  const messages = useMemo(() => getActiveMessages(), [conversations, activeConversationId]);

  const setMessages = useCallback(
    (newMessages: Message[]) => {
      if (!activeConversationId) return;
      storeSetMessages(activeConversationId, newMessages);
    },
    [activeConversationId, storeSetMessages]
  );

  // ── Onboarding ────────────────────────────────────────────────────────────
  useEffect(() => {
    const onboardingDone = localStorage.getItem("onboarding_completed");
    if (!onboardingDone) {
      setIsOnboardingVisible(true);
    }
  }, []);

  // ── Fetch models wrapper ──────────────────────────────────────────────────
  const fetchModels = useCallback(
    async (apiKey?: string, providerId?: string) => {
      const { activeProvider } = useModelStore.getState();
      const targetProvider = providerId || activeProvider || "openai";
      const key = apiKey ?? apiKeys[targetProvider] ?? "";
      if (key) {
        await storeFetchModels(key, targetProvider);
      }
    },
    [apiKeys, storeFetchModels]
  );

  // Auto-fetch models if the list is empty but we have API keys
  useEffect(() => {
    if (models.length === 0 && !isLoadingModels) {
      const providersWithKeys = Object.entries(apiKeys).filter(([_, key]) => !!key);
      if (providersWithKeys.length > 0) {
        // Fetch for the first provider that has a key
        const [providerId, key] = providersWithKeys[0];
        fetchModels(key, providerId);
      }
    }
  }, [apiKeys, models.length, isLoadingModels, fetchModels]);

  // ── Actions ───────────────────────────────────────────────────────────────
  const startNewConversation = useCallback(() => {
    storeStartNew();
    setIsSidebarOpen(false);
  }, [storeStartNew]);

  const loadConversation = useCallback(
    (id: string) => {
      storeLoad(id);
      setIsSidebarOpen(false);
    },
    [storeLoad]
  );

  const deleteConversation = useCallback(
    (id: string) => {
      storeDelete(id);
    },
    [storeDelete]
  );

  const clearConversations = useCallback(() => {
    storeClear();
  }, [storeClear]);

  const startEditingMessage = (index: number) => {
    setEditingMessageIndex(index);
    setEditingContent(
      typeof messages[index].content === "string"
        ? (messages[index].content as string)
        : ""
    );
  };

  const cancelEditing = () => {
    setEditingMessageIndex(null);
    setEditingContent("");
  };

  const sendMessage = async () => {
    const trimmed = inputMessage.trim();
    if (!trimmed || isLoading) return;

    // Auto-create conversation if none active
    let convId = activeConversationId;
    if (!convId) {
      convId = storeStartNew();
    }

    let messageContent: string | any[] = trimmed;
    if (uploadedAttachments.length > 0) {
      messageContent = [
        { type: "text", text: trimmed },
        ...uploadedAttachments.map((att) => ({
          type: att.type === "image" ? "image_url" : "file",
          ...(att.type === "image"
            ? { image_url: { url: att.dataUrl } }
            : { file: { url: att.dataUrl, name: att.name, mimeType: att.mimeType } }),
        })),
      ];
    }

    const userMessage: Message = {
      role: "user",
      content: messageContent,
      _createdAt: Date.now(),
      _eventId: uuidv4(),
    };

    const currentMessages = getActiveMessages();
    const updatedMessages = [...currentMessages, userMessage];
    storeSetMessages(convId, updatedMessages);
    setInputMessage("");
    setIsLoading(true);
    setStreamingContent("");
    setThinkingContent("");

    // Auto-title based on first message
    if (currentMessages.length === 0) {
      const title = trimmed.slice(0, 50) + (trimmed.length > 50 ? "…" : "");
      updateConversationTitle(convId, title);
    }

    try {
      const { streamText } = await import("ai");
      const { getProvider } = await import("@/lib/ai-providers");

      // Use selected model, or first available model
      const model = selectedModel || models[0];
      
      if (!model) {
        throw new Error("No models available. Please check your API keys in Settings.");
      }

      let modelId = model.id;
      if (modelId.startsWith("models/")) {
        modelId = modelId.replace("models/", "");
      }
      
      const provider = getProvider(modelId, apiKeys, model.provider);

      const result = await streamText({
        model: provider(modelId),
        messages: updatedMessages.map((m) => {
          if (typeof m.content === "string") {
            return { role: m.role, content: m.content };
          } else {
            return {
              role: m.role,
              content: m.content.map((c: any) => {
                if (c.type === "text") return { type: "text", text: c.text };
                if (c.type === "image_url" && c.image_url?.url) {
                  return { type: "image", image: new URL(c.image_url.url) };
                }
                if (c.type === "file" && c.file?.url) {
                  return { type: "file", data: new URL(c.file.url), mimeType: c.file.mimeType };
                }
                return { type: "text", text: "" };
              }).filter((c: any) => c.text !== "" || c.image || c.data),
            };
          }
        }) as any,
      });

      let fullContent = "";
      const { extractThinkingFromStream } = await import("@/utils/thinkingParser");
      
      for await (const delta of result.textStream) {
        fullContent += delta;
        const parsed = extractThinkingFromStream(fullContent);
        setThinkingContent(parsed.thinking);
        setStreamingContent(parsed.content);
      }

      const finalParsed = extractThinkingFromStream(fullContent);

      const assistantMessage: Message = {
        role: "assistant",
        content: finalParsed.content, // Optionally, you could store thinking in the message metadata or format it back
        _createdAt: Date.now(),
        _eventId: uuidv4(),
      };
      
      // If we want to preserve thinking in the history, we should save fullContent
      assistantMessage.content = fullContent;

      storeSetMessages(convId, [...updatedMessages, assistantMessage]);
      setStreamingContent("");
      setThinkingContent("");
    } catch (error: any) {
      console.error(error);
      const errorMessage: Message = {
        role: "assistant",
        content: `Error: ${error.message || "Failed to generate response"}`,
        _createdAt: Date.now(),
        _eventId: uuidv4(),
      };
      storeSetMessages(convId, [...updatedMessages, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleModelChange = useCallback(
    (model: Model) => {
      setSelectedModel(model);
      setIsModelDrawerOpen(false);
    },
    [setSelectedModel]
  );

  const getActiveConversationId = () => activeConversationId;

  const contextValue: ChatContextType = {
    isSettingsOpen,
    setIsSettingsOpen,
    isSidebarOpen,
    setIsSidebarOpen,
    isSidebarCollapsed,
    setIsSidebarCollapsed,
    isModelDrawerOpen,
    setIsModelDrawerOpen,
    isMobile,
    initialSettingsTab,
    setInitialSettingsTab,
    textareaHeight,
    setTextareaHeight,
    isOnboardingVisible,
    setIsOnboardingVisible,
    baseUrl: "",
    setBaseUrl: () => { },
    apiKeys,
    setApiKey,
    models,
    selectedModel,
    setSelectedModel,
    isLoadingModels,
    fetchModels,
    handleModelChange,
    lowBalanceWarningForModel: false,
    conversations,
    activeConversationId,
    messages,
    setMessages,
    inputMessage,
    setInputMessage,
    isLoading,
    streamingContent,
    thinkingContent,
    getStreamingContentFor: () => streamingContent,
    getThinkingContentFor: () => thinkingContent,
    startNewConversation,
    loadConversation,
    deleteConversation,
    sendMessage,
    clearConversations,
    isAuthenticated: true,
    isSyncing: false,
    isWalletLoading: false,
    isPaymentProcessing: false,
    balance: 0,
    conversationsLoaded: true,
    getActiveConversationId,
    uploadedAttachments,
    setUploadedAttachments,
    configuredModels: models.map((m) => m.id),
    toggleConfiguredModel: () => { },
    setConfiguredModels: () => { },
    modelProviderMap: {},
    setModelProviderFor: () => { },
    saveInlineEdit: async () => { },
    retryMessage: () => { },
    editingMessageIndex,
    editingContent,
    setEditingContent,
    startEditingMessage,
    cancelEditing,
    messagesEndRef,
  };

  return (
    <ChatContext.Provider value={contextValue}>{children}</ChatContext.Provider>
  );
};
