"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Key,
  ChevronRight,
  Check,
  Loader2,
  Sparkles,
  Zap,
  Shield,
  AlertCircle,
  Search,
} from "lucide-react";
import { useChat } from "@/context/ChatProvider";
import { useModelStore, useApiKeyStore } from "@/store/chatStore";

const PROVIDERS = [
  {
    id: "openai",
    name: "OpenAI",
    description: "Industry standard with GPT-4o",
    icon: Zap,
    color: "from-emerald-500/20 to-emerald-600/20",
    borderColor: "border-emerald-500/30",
  },
  {
    id: "anthropic",
    name: "Anthropic",
    description: "Deep reasoning with Claude 3.5",
    icon: Shield,
    color: "from-orange-500/20 to-orange-600/20",
    borderColor: "border-orange-500/30",
  },
  {
    id: "google",
    name: "Google",
    description: "Long context with Gemini 2.0",
    icon: Sparkles,
    color: "from-blue-500/20 to-blue-600/20",
    borderColor: "border-blue-500/30",
  },
];

export default function OnboardingModal() {
  const { setIsOnboardingVisible } = useChat();
  const { setApiKey } = useApiKeyStore();
  const { fetchModels, models: storedModels, setSelectedModel } = useModelStore();

  const [step, setStep] = useState(1);
  const [selectedProvider, setSelectedProvider] = useState<string | null>(null);
  const [apiKey, setApiKeyInput] = useState("");
  const [isFetching, setIsFetching] = useState(false);
  const [selectedModelId, setSelectedModelId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const handleProviderSelect = (id: string) => {
    setSelectedProvider(id);
    setError(null);
  };

  const handleNext = async () => {
    if (step === 1 && selectedProvider && apiKey) {
      setError(null);
      setIsFetching(true);

      try {
        // Save key first, then fetch models for that specific provider
        setApiKey(selectedProvider, apiKey);
        await fetchModels(apiKey, selectedProvider);

        // Check if models were loaded
        const { models } = useModelStore.getState();
        if (models.length > 0) {
          setStep(2);
        } else {
          setError("No models found. Check your API key and try again.");
        }
      } catch (err: any) {
        setError(err?.message?.slice(0, 120) || "Failed to fetch models. Please check your API key.");
      } finally {
        setIsFetching(false);
      }
    } else if (step === 2 && selectedModelId) {
      const { models } = useModelStore.getState();
      const model = models.find((m) => m.id === selectedModelId);
      if (model) {
        setSelectedModel(model);
        localStorage.setItem("onboarding_completed", "true");
        setIsOnboardingVisible(false);
      }
    }
  };

  const filteredModels = storedModels.filter(
    (m) =>
      m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.id.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-background/80 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="w-full max-w-xl bg-card border border-border rounded-3xl shadow-2xl overflow-hidden relative flex flex-col"
        style={{ height: "80vh" }}
      >
        <div className="flex-1 overflow-y-auto p-8">
          <AnimatePresence mode="wait">
            {step === 1 ? (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="space-y-2">
                  <h2 className="text-3xl font-bold tracking-tight">
                    Welcome to Routstr
                  </h2>
                  <p className="text-muted-foreground">
                    Select your preferred AI provider to get started.
                  </p>
                </div>

                {error && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    className="bg-destructive/10 border border-destructive/20 rounded-xl p-3 flex items-center gap-2 text-destructive text-sm"
                  >
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <p>{error}</p>
                  </motion.div>
                )}

                <div className="grid grid-cols-1 gap-3">
                  {PROVIDERS.map((provider) => (
                    <div key={provider.id} className="space-y-2">
                      <button
                        onClick={() => handleProviderSelect(provider.id)}
                        className={`w-full flex items-center gap-4 p-4 rounded-2xl border transition-all ${
                          selectedProvider === provider.id
                            ? `${provider.borderColor} bg-muted`
                            : "border-border hover:border-border/80 hover:bg-muted/30"
                        }`}
                      >
                        <div
                          className={`p-3 rounded-xl bg-gradient-to-br ${provider.color}`}
                        >
                          <provider.icon className="h-6 w-6" />
                        </div>
                        <div className="text-left flex-1">
                          <div className="font-bold">{provider.name}</div>
                          <div className="text-xs text-muted-foreground">
                            {provider.description}
                          </div>
                        </div>
                        {selectedProvider === provider.id && (
                          <div className="h-5 w-5 bg-primary rounded-full flex items-center justify-center">
                            <Check className="h-3 w-3 text-primary-foreground" />
                          </div>
                        )}
                      </button>

                      <AnimatePresence>
                        {selectedProvider === provider.id && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="overflow-hidden px-1"
                          >
                            <div className="relative pt-2">
                              <Key className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                              <input
                                type="password"
                                placeholder={`Enter your ${provider.name} API Key`}
                                value={apiKey}
                                onChange={(e) => setApiKeyInput(e.target.value)}
                                className="w-full bg-muted/50 border border-border rounded-xl py-3 pl-10 pr-4 text-sm focus:ring-1 focus:ring-primary"
                              />
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  ))}
                </div>

                <button
                  onClick={handleNext}
                  disabled={!selectedProvider || !apiKey || isFetching}
                  className="w-full bg-foreground text-background font-bold py-4 rounded-2xl hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
                >
                  {isFetching ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" />
                      <span>Fetching Models...</span>
                    </>
                  ) : (
                    <>
                      <span>Continue</span>
                      <ChevronRight className="h-5 w-5" />
                    </>
                  )}
                </button>
              </motion.div>
            ) : (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="space-y-2">
                  <h2 className="text-3xl font-bold tracking-tight">
                    Select a Model
                  </h2>
                  <p className="text-muted-foreground">
                    Choose the model you'd like to use for your first chat.
                  </p>
                </div>

                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <input
                    type="text"
                    placeholder="Search models..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-muted/50 border border-border rounded-xl py-3 pl-10 pr-4 text-sm focus:ring-1 focus:ring-primary"
                  />
                </div>

                <div className="grid grid-cols-1 gap-2">
                  {filteredModels.length > 0 ? (
                    filteredModels.map((model) => (
                      <button
                        key={model.id}
                        onClick={() => setSelectedModelId(model.id)}
                        className={`w-full flex items-center justify-between p-4 rounded-xl border transition-all ${
                          selectedModelId === model.id
                            ? "border-primary bg-primary/5 text-primary"
                            : "border-border hover:bg-muted/30 text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        <div className="font-medium">{model.name}</div>
                        {selectedModelId === model.id && (
                          <Check className="h-4 w-4" />
                        )}
                      </button>
                    ))
                  ) : (
                    <div className="text-center py-8 text-muted-foreground">
                      {searchQuery
                        ? `No models matching "${searchQuery}"`
                        : "No models available"}
                    </div>
                  )}
                </div>

                <button
                  onClick={handleNext}
                  disabled={!selectedModelId}
                  className="w-full bg-primary text-primary-foreground font-bold py-4 rounded-2xl hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
                >
                  <span>Start Chatting</span>
                  <ChevronRight className="h-5 w-5" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="px-8 py-4 bg-muted/30 border-t border-border flex justify-between items-center text-xs text-muted-foreground">
          <div>Step {step} of 2</div>
          <div className="flex gap-1">
            <div
              className={`h-1.5 w-6 rounded-full transition-colors ${
                step === 1 ? "bg-primary" : "bg-muted"
              }`}
            />
            <div
              className={`h-1.5 w-6 rounded-full transition-colors ${
                step === 2 ? "bg-primary" : "bg-muted"
              }`}
            />
          </div>
        </div>
      </motion.div>
    </div>
  );
}
