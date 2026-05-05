"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { v4 as uuidv4 } from "uuid";
import { Message, Conversation, Model } from "@/types/chat";

// ─── Provider config ───────────────────────────────────────────────────────────

type ProviderId = "openai" | "anthropic" | "google" | string;

const PROVIDER_ENDPOINTS: Record<string, string> = {
  openai: "https://api.openai.com/v1/models",
  anthropic: "https://api.anthropic.com/v1/models",
  google: "https://generativelanguage.googleapis.com/v1beta/models",
};

const parseModels = (json: any, providerId: string): Model[] => {
  const raw: any[] = json.data || json.models || [];
  return raw
    .filter((m: any) => {
      const id: string = m.id || m.name || "";
      // For Anthropic, only include claude models that support messages
      if (providerId === "anthropic") {
        return id.includes("claude") && !id.includes("instant");
      }
      // For Google, filter to generative models only
      if (providerId === "google") {
        const supported: string[] = m.supportedGenerationMethods || [];
        return supported.includes("generateContent");
      }
      // For OpenAI, skip embedding/dall-e/whisper/tts
      if (providerId === "openai") {
        return (
          id.startsWith("gpt") ||
          id.startsWith("o1") ||
          id.startsWith("o3") ||
          id.startsWith("chatgpt")
        );
      }
      return true;
    })
    .map((m: any) => {
      let id: string = m.id || m.name || "";
      if (providerId === "google" && id.startsWith("models/")) {
        id = id.replace("models/", "");
      }
      const displayName =
        m.displayName || m.name || id;
      return {
        id,
        name: displayName,
        provider: providerId,
        description: m.description,
        sats_pricing: m.sats_pricing || { completion: 0, max_cost: 0 },
      };
    });
};

// ─── Models store ─────────────────────────────────────────────────────────────

interface ModelStore {
  models: Model[];
  selectedModel: Model | null;
  isLoadingModels: boolean;
  activeProvider: ProviderId | null;
  setModels: (models: Model[]) => void;
  setSelectedModel: (model: Model) => void;
  setIsLoadingModels: (v: boolean) => void;
  setActiveProvider: (p: ProviderId) => void;
  fetchModels: (apiKey: string, providerId: ProviderId) => Promise<void>;
}

export const useModelStore = create<ModelStore>()(
  persist(
    (set, get) => ({
      models: [],
      selectedModel: null,
      isLoadingModels: false,
      activeProvider: null,

      setModels: (models) => set({ models }),
      setSelectedModel: (model) => set({ selectedModel: model }),
      setIsLoadingModels: (v) => set({ isLoadingModels: v }),
      setActiveProvider: (p) => set({ activeProvider: p }),

      fetchModels: async (apiKey: string, providerId: ProviderId) => {
        set({ isLoadingModels: true });
        try {
          const endpoint = PROVIDER_ENDPOINTS[providerId];
          if (!endpoint) throw new Error(`Unknown provider: ${providerId}`);

          const headers: Record<string, string> = {
            "Content-Type": "application/json",
          };

          if (providerId === "openai") {
            headers["Authorization"] = `Bearer ${apiKey}`;
          } else if (providerId === "anthropic") {
            headers["x-api-key"] = apiKey;
            headers["anthropic-version"] = "2023-06-01";
          } else if (providerId === "google") {
            // Google uses query param
          }

          const url =
            providerId === "google"
              ? `${endpoint}?key=${apiKey}`
              : endpoint;

          const res = await fetch(url, { headers });
          if (!res.ok) {
            const body = await res.text();
            throw new Error(`API error ${res.status}: ${body.slice(0, 200)}`);
          }
          const json = await res.json();
          const models = parseModels(json, providerId);

          set({ models, activeProvider: providerId });
          if (!get().selectedModel && models.length > 0) {
            set({ selectedModel: models[0] });
          }
        } catch (err) {
          console.error("fetchModels error:", err);
          throw err;
        } finally {
          set({ isLoadingModels: false });
        }
      },
    }),
    {
      name: "routstr-models",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        models: state.models,
        selectedModel: state.selectedModel,
        activeProvider: state.activeProvider,
      }),
    }
  )
);

// ─── Conversations store ──────────────────────────────────────────────────────

interface ConversationStore {
  conversations: Conversation[];
  activeConversationId: string | null;
  getActiveMessages: () => Message[];
  startNewConversation: () => string;
  loadConversation: (id: string) => void;
  deleteConversation: (id: string) => void;
  clearConversations: () => void;
  setMessages: (id: string, messages: Message[]) => void;
  updateConversationTitle: (id: string, title: string) => void;
}

export const useConversationStore = create<ConversationStore>()(
  persist(
    (set, get) => ({
      conversations: [],
      activeConversationId: null,

      getActiveMessages: () => {
        const { conversations, activeConversationId } = get();
        return (
          conversations.find((c) => c.id === activeConversationId)?.messages ||
          []
        );
      },

      startNewConversation: () => {
        const id = uuidv4();
        const newConv: Conversation = { id, title: "New Chat", messages: [] };
        set((s) => ({
          conversations: [newConv, ...s.conversations],
          activeConversationId: id,
        }));
        return id;
      },

      loadConversation: (id) => set({ activeConversationId: id }),

      deleteConversation: (id) =>
        set((s) => {
          const remaining = s.conversations.filter((c) => c.id !== id);
          return {
            conversations: remaining,
            activeConversationId:
              s.activeConversationId === id
                ? remaining[0]?.id || null
                : s.activeConversationId,
          };
        }),

      clearConversations: () =>
        set({ conversations: [], activeConversationId: null }),

      setMessages: (id, messages) =>
        set((s) => ({
          conversations: s.conversations.map((c) =>
            c.id === id ? { ...c, messages } : c
          ),
        })),

      updateConversationTitle: (id, title) =>
        set((s) => ({
          conversations: s.conversations.map((c) =>
            c.id === id ? { ...c, title } : c
          ),
        })),
    }),
    {
      name: "routstr-conversations",
      storage: createJSONStorage(() => localStorage),
    }
  )
);

// ─── API Keys store ───────────────────────────────────────────────────────────

interface ApiKeyStore {
  apiKeys: Record<string, string>;
  setApiKey: (provider: string, key: string) => void;
  clearApiKeys: () => void;
}

export const useApiKeyStore = create<ApiKeyStore>()(
  persist(
    (set) => ({
      apiKeys: {},
      setApiKey: (provider, key) =>
        set((s) => ({ apiKeys: { ...s.apiKeys, [provider]: key } })),
      clearApiKeys: () => set({ apiKeys: {} }),
    }),
    {
      name: "routstr-api-keys",
      storage: createJSONStorage(() => localStorage),
    }
  )
);
