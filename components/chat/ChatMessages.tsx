"use client";

import { Message, MessageContent } from "@/types/chat";
import { ArrowDown, Copy, Check, Edit } from "lucide-react";
import MessageContentRenderer from "@/components/MessageContent";
import ThinkingSection from "@/components/ui/ThinkingSection";
import {
  RefObject,
  useState,
  useRef,
  useEffect,
  useCallback,
} from "react";

interface ChatMessagesProps {
  messages: Message[];
  streamingContent: string;
  thinkingContent: string;
  editingMessageIndex: number | null;
  editingContent: string;
  setEditingContent: (content: string) => void;
  startEditingMessage: (index: number) => void;
  cancelEditing: () => void;
  saveInlineEdit: () => void;
  retryMessage: (index: number) => void;
  getTextFromContent: (content: string | MessageContent[]) => string;
  messagesEndRef: RefObject<HTMLDivElement | null>;
  isMobile: boolean;
  textareaHeight?: number;
  isLoading: boolean;
  isPaymentProcessing: boolean;
  isLoadingChatFromUrl?: boolean;
}

export default function ChatMessages({
  messages,
  streamingContent,
  thinkingContent,
  messagesEndRef,
  isMobile,
  isLoading,
  getTextFromContent,
}: ChatMessagesProps) {
  const [showScrollButton, setShowScrollButton] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;
    const handleScroll = () => {
      const { scrollTop, scrollHeight, clientHeight } = container;
      setShowScrollButton(scrollHeight - scrollTop - clientHeight > 200);
    };
    container.addEventListener("scroll", handleScroll);
    return () => container.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messagesEndRef]);

  if (!mounted) {
    return (
      <div
        ref={scrollContainerRef}
        className="flex-1 overflow-y-auto flex flex-col relative"
        style={{ paddingTop: "calc(60px + env(safe-area-inset-top))" }}
      >
        <div className="mx-auto w-full max-w-3xl px-4 py-8 flex flex-col gap-8">
          <div className="h-4" />
        </div>
      </div>
    );
  }

  return (
    <div
      ref={scrollContainerRef}
      className="flex-1 overflow-y-auto flex flex-col relative"
      style={{ paddingTop: "calc(60px + env(safe-area-inset-top))" }}
    >
      {showScrollButton && (
        <button
          onClick={scrollToBottom}
          className="fixed z-50 right-6 bottom-32 bg-background border border-border rounded-full p-2 shadow-lg hover:bg-muted transition-colors"
        >
          <ArrowDown className="w-4 h-4" />
        </button>
      )}

      <div className="mx-auto w-full max-w-3xl px-4 py-8 flex flex-col gap-8">
        {messages.map((message, index) => (
          <div
            key={index}
            className={`flex flex-col ${message.role === "user" ? "items-end" : "items-start"}`}
          >
            <div
              className={`max-w-[85%] rounded-2xl px-4 py-2 ${
                message.role === "user" ? "bg-muted text-foreground" : "text-foreground"
              }`}
            >
               <MessageContentRenderer content={message.content} />
            </div>
          </div>
        ))}

        {thinkingContent && (
          <ThinkingSection 
            thinkingContent={thinkingContent} 
            isStreaming={true} 
          />
        )}
        {streamingContent && (
          <div className="flex flex-col items-start">
            <div className="max-w-[85%] rounded-2xl px-4 py-2 text-foreground">
               <MessageContentRenderer content={streamingContent} />
            </div>
          </div>
        )}

        {isLoading && !streamingContent && !thinkingContent && (
          <div className="flex gap-1 p-2">
            <div className="w-1.5 h-1.5 bg-foreground/30 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
            <div className="w-1.5 h-1.5 bg-foreground/30 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
            <div className="w-1.5 h-1.5 bg-foreground/30 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
          </div>
        )}

        <div ref={messagesEndRef} className="h-4" />
      </div>
    </div>
  );
}
