"use client";

import { useEffect, useState } from "react";
import GeneralTab from "./settings/GeneralTab";
import ModelsTab from "@/components/settings/ModelsTab";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { Drawer, DrawerContent, DrawerTitle } from "@/components/ui/drawer";
import { ModalShell } from "@/components/ui/ModalShell";
import CloseButton from "@/components/ui/CloseButton";

type SettingsTab = "settings" | "models";

const TABS: { key: SettingsTab; label: string }[] = [
  { key: "settings", label: "General" },
  { key: "models", label: "Models & API" },
];

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialActiveTab?: string;
  // kept for compat but unused — ModelsTab reads from Zustand directly
  models?: any[];
  clearConversations?: () => void;
  configuredModels?: string[];
  toggleConfiguredModel?: (modelId: string) => void;
  isMobile?: boolean;
}

const SettingsModal = ({
  isOpen,
  onClose,
  initialActiveTab,
  isMobile: propIsMobile,
}: SettingsModalProps) => {
  const [activeTab, setActiveTab] = useState<SettingsTab>(
    (initialActiveTab as SettingsTab) || "settings"
  );
  const mediaQueryIsMobile = useMediaQuery("(max-width: 640px)");
  const isMobile = propIsMobile ?? mediaQueryIsMobile;

  useEffect(() => {
    if (isOpen) {
      const tab = initialActiveTab as SettingsTab;
      setActiveTab(TABS.find((t) => t.key === tab) ? tab : "settings");
    }
  }, [initialActiveTab, isOpen]);

  if (!isOpen) return null;

  const tabButtonBase =
    "px-4 py-2 text-sm font-medium shrink-0 whitespace-nowrap cursor-pointer";

  const renderActiveTab = () => {
    switch (activeTab) {
      case "settings":
        return <GeneralTab onClose={onClose} />;
      case "models":
        return <ModelsTab />;
      default:
        return null;
    }
  };

  const contentBody = (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="bg-card flex justify-between items-center p-4 shrink-0">
        <h2 className="text-xl font-semibold text-foreground">Settings</h2>
        <CloseButton
          onClick={onClose}
          className="text-foreground/70 hover:text-foreground"
          iconClassName="h-5 w-5"
        />
      </div>

      {/* Tabs */}
      <div className="flex border-b border-border shrink-0 overflow-x-auto">
        {TABS.map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              className={`${tabButtonBase} ${
                isActive
                  ? "text-foreground border-b-2 border-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
              onClick={() => setActiveTab(tab.key)}
              type="button"
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="p-4 flex-1 overflow-y-auto">{renderActiveTab()}</div>
    </div>
  );

  if (isMobile) {
    return (
      <Drawer
        open={isOpen}
        onOpenChange={(open) => {
          if (!open) onClose();
        }}
      >
        <DrawerContent className="bg-card flex flex-col rounded-t-[10px] mt-24 h-[80%] outline-none z-60 overflow-hidden">
          <DrawerTitle className="sr-only">Settings</DrawerTitle>
          {contentBody}
        </DrawerContent>
      </Drawer>
    );
  }

  return (
    <ModalShell
      open={isOpen}
      onClose={onClose}
      overlayClassName="bg-black/70 backdrop-blur-sm z-50"
      contentClassName="bg-card rounded-2xl overflow-hidden w-full max-w-2xl h-[70vh] border border-border shadow-2xl flex flex-col"
    >
      {contentBody}
    </ModalShell>
  );
};

export default SettingsModal;
