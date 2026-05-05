"use client";

import {
  useRef,
  useEffect,
  useState,
  useCallback,
} from "react";
import { ArrowUp, FileText, Loader2, Paperclip, X } from "lucide-react";
import { MessageAttachment } from "@/types/chat";

const BASE_TEXTAREA_HEIGHT = 44;
const MAX_TEXTAREA_HEIGHT_MOBILE = 160;
const MAX_TEXTAREA_HEIGHT = 220;

interface ChatInputProps {
  inputMessage: string;
  setInputMessage: (message: string) => void;
  uploadedAttachments: MessageAttachment[];
  setUploadedAttachments: React.Dispatch<React.SetStateAction<MessageAttachment[]>>;
  sendMessage: () => void;
  isLoading: boolean;
  setTextareaHeight: (height: number) => void;
  isSidebarCollapsed: boolean;
  isMobile: boolean;
  hasMessages: boolean;
  isLoadingModels: boolean;
  isWalletLoading: boolean;
  isLoadingChatFromUrl?: boolean;
}

export default function ChatInput({
  inputMessage,
  setInputMessage,
  uploadedAttachments,
  setUploadedAttachments,
  sendMessage,
  isLoading,
  setTextareaHeight,
  isSidebarCollapsed,
  isMobile,
  hasMessages,
  isLoadingModels,
  isWalletLoading,
  isLoadingChatFromUrl,
}: ChatInputProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const maxHeight = isMobile ? MAX_TEXTAREA_HEIGHT_MOBILE : MAX_TEXTAREA_HEIGHT;

  // Auto-resize textarea
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    const h = Math.min(el.scrollHeight, maxHeight);
    el.style.height = `${Math.max(h, BASE_TEXTAREA_HEIGHT)}px`;
    setTextareaHeight(Math.max(h, BASE_TEXTAREA_HEIGHT));
  }, [inputMessage, maxHeight, setTextareaHeight]);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files) return;
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const attachment: MessageAttachment = {
        id: Math.random().toString(36).substring(7),
        name: file.name,
        mimeType: file.type,
        size: file.size,
        dataUrl: await new Promise((r) => {
          const reader = new FileReader();
          reader.onload = () => r(reader.result as string);
          reader.readAsDataURL(file);
        }),
        type: file.type.startsWith("image/") ? "image" : "file",
      };
      setUploadedAttachments((prev) => [...prev, attachment]);
    }
    event.target.value = "";
  };

  const canSend = !isLoading && inputMessage.trim().length > 0;

  const inputBox = (
    <div className="w-full max-w-3xl mx-auto">
      {/* Attachment preview */}
      {uploadedAttachments.length > 0 && (
        <div className="flex gap-2 px-3 overflow-x-auto">
          {uploadedAttachments.map((att) => (
            <div key={att.id} className="relative group shrink-0">
              <div className="w-16 h-16 bg-muted rounded-xl flex items-center justify-center overflow-hidden border border-border">
                {att.type === "image" ? (
                  <img src={att.dataUrl} className="object-cover w-full h-full" alt={att.name} />
                ) : (
                  <FileText className="h-6 w-6 text-muted-foreground" />
                )}
              </div>
              <button
                onClick={() =>
                  setUploadedAttachments((prev) => prev.filter((a) => a.id !== att.id))
                }
                className="absolute -top-1 -right-1 bg-destructive text-destructive-foreground rounded-full p-0.5"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Input row */}
      <div className="flex items-center gap-2 p-2 bg-muted/40 border border-border rounded-3xl shadow-sm">
        <button
          onClick={() => fileInputRef.current?.click()}
          className="shrink-0 p-2 mb-0.5 hover:bg-muted rounded-full transition-colors text-muted-foreground hover:text-foreground"
          title="Attach file"
        >
          <Paperclip className="h-5 w-5" />
        </button>
        <input
          ref={fileInputRef}
          type="file"
          multiple
          className="hidden"
          onChange={handleFileUpload}
        />

        <textarea
          ref={textareaRef}
          value={inputMessage}
          onChange={(e) => setInputMessage(e.target.value)}
          placeholder="Ask anything..."
          className="flex-1 bg-transparent border-none outline-none resize-none py-2.5 text-sm leading-relaxed placeholder:text-muted-foreground"
          style={{
            height: `${BASE_TEXTAREA_HEIGHT}px`,
            maxHeight: `${maxHeight}px`,
            boxShadow: "none",
          }}
          rows={1}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              if (canSend) sendMessage();
            }
          }}
        />

        <button
          onClick={() => canSend && sendMessage()}
          disabled={!canSend}
          className="shrink-0 p-2 mb-0.5 bg-foreground text-background rounded-full hover:opacity-80 disabled:opacity-30 transition-all"
          title="Send"
        >
          {isLoading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <ArrowUp className="h-4 w-4" />
          )}
        </button>
      </div>
    </div>
  );

  // Empty state: centered in the viewport
  if (!hasMessages && !isLoadingChatFromUrl) {
    return (
      <div className="absolute inset-0 flex flex-col items-center justify-center px-4 pointer-events-none">
        <div className="w-full max-w-3xl space-y-6 pointer-events-auto">
          <h1 className="text-3xl font-bold text-center tracking-tight">
            How can I help?
          </h1>
          {inputBox}
        </div>
      </div>
    );
  }

  // Active chat: fixed bottom bar
  return (
    <div className="absolute bottom-0 left-0 right-0 px-4 pb-4 pt-12 bg-gradient-to-t from-background via-background/95 to-transparent pointer-events-none">
      <div className="pointer-events-auto">
        {inputBox}
      </div>
    </div>
  );
}
